import { ObjectId, type Filter } from "mongodb";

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

export async function insertBooking(booking: NewBooking): Promise<IBooking> {
  const record: IBooking = { ...booking, _id: new ObjectId() };
  await bookingCollection.insertOne(record);
  return record;
}

export async function ensureBookingIndexes(): Promise<void> {
  await bookingCollection.createIndex(
    { userId: 1, idempotencyKey: 1 },
    {
      unique: true,
      partialFilterExpression: { idempotencyKey: { $type: "string" } },
    },
  );
  await bookingCollection.createIndex(
    { providerTransactionId: 1 },
    { unique: true },
  );
  await bookingCollection.createIndex({ userId: 1, createdAt: -1 });
}
