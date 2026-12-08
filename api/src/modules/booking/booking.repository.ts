import { MongoServerError, ObjectId, type Filter } from "mongodb";

import { db } from "../../config/db.ts";
import type { IBooking, NewBooking } from "./booking.model.ts";

const bookingCollection = db.collection<IBooking>("bookings");
const trainCollection = db.collection<{
  _id: ObjectId;
  capacity: number;
  confirmedCount: number;
}>("trains");

export async function findTrainForBooking(
  trainId: string,
): Promise<{ _id: ObjectId; remainingSeats: number } | null> {
  const train = await trainCollection.findOne(
    { _id: new ObjectId(trainId) },
    { projection: { _id: 1, capacity: 1, confirmedCount: 1 } },
  );

  if (!train) {
    return null;
  }

  return {
    _id: train._id,
    remainingSeats: train.capacity - train.confirmedCount,
  };
}

export async function findBookingByIdempotencyKey(
  userId: string,
  idempotencyKey: string,
): Promise<IBooking | null> {
  const filter: Filter<IBooking> = { userId, idempotencyKey };
  return bookingCollection.findOne(filter);
}

export async function findBookingById(
  bookingId: ObjectId,
  viewerFilter: { userId?: string },
): Promise<IBooking | null> {
  const filter: Filter<IBooking> = { _id: bookingId, ...viewerFilter };
  return bookingCollection.findOne(filter);
}

export async function insertBooking(booking: NewBooking): Promise<IBooking> {
  const record: IBooking = { ...booking, _id: new ObjectId() };
  await bookingCollection.insertOne(record);
  return record;
}

export async function ensureBookingIndexes(): Promise<void> {
  try {
    await bookingCollection.createIndex(
      { userId: 1, idempotencyKey: 1 },
      {
        unique: true,
        partialFilterExpression: { idempotencyKey: { $type: "string" } },
      },
    );
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 86) {
      throw error;
    }

    const indexes = await bookingCollection.indexes();
    const existingUniqueIndex = indexes.some(
      (index) =>
        index.unique === true &&
        !index.partialFilterExpression &&
        Object.keys(index.key).length === 2 &&
        index.key.userId === 1 &&
        index.key.idempotencyKey === 1,
    );

    if (!existingUniqueIndex) {
      throw error;
    }

    console.warn(
      "Using the existing unique booking idempotency index; it has no legacy-record partial filter.",
    );
  }

  await bookingCollection.createIndex(
    { providerTransactionId: 1 },
    { unique: true },
  );
  await bookingCollection.createIndex({ userId: 1, createdAt: -1 });
}
