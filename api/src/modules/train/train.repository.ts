import { ObjectId, type ClientSession, type Filter } from "mongodb";

import { db } from "../../config/db.ts";
import {
  canDeleteTrain,
  trainOwnerScope,
  trainSearchPattern,
  type TrainActor,
  type TrainSearchCriteria,
} from "./train.domain.ts";
import type { ITrain, NewTrain, TrainEditableFields } from "./train.model.ts";

const trainCollection = db.collection<ITrain>("trains");
const bookingCollection = db.collection<{
  _id: ObjectId;
  trainId: ObjectId | string;
}>("bookings");

async function findTrainByIdForActor(
  trainId: string,
  actor: TrainActor,
  session?: ClientSession,
): Promise<ITrain | null> {
  const options = session ? { session } : {};
  const scope = trainOwnerScope(actor);
  const byObjectId = await trainCollection.findOne(
    { _id: new ObjectId(trainId), ...scope },
    options,
  );

  if (byObjectId) {
    return byObjectId;
  }

  return trainCollection.findOne({ _id: trainId, ...scope }, options);
}

export async function insertTrain(train: NewTrain): Promise<ITrain> {
  const record: ITrain = { ...train, _id: new ObjectId() };
  await trainCollection.insertOne(record);
  return record;
}

export async function findCatalogTrains(
  criteria: TrainSearchCriteria,
): Promise<ITrain[]> {
  const filter: Filter<ITrain> = {};
  if (criteria.origin) {
    filter.origin = { $regex: trainSearchPattern(criteria.origin) };
  }
  if (criteria.destination) {
    filter.destination = { $regex: trainSearchPattern(criteria.destination) };
  }

  return trainCollection.find(filter).sort({ createdAt: -1 }).toArray();
}

export async function findManagedTrains(
  actor: TrainActor,
  page: number,
  pageSize: number,
): Promise<{ trains: ITrain[]; totalItems: number }> {
  const filter: Filter<ITrain> = trainOwnerScope(actor);
  const [trains, totalItems] = await Promise.all([
    trainCollection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    trainCollection.countDocuments(filter),
  ]);

  return { trains, totalItems };
}

export async function updateTrain(
  trainId: string,
  actor: TrainActor,
  fields: Partial<TrainEditableFields>,
): Promise<ITrain | null> {
  const train = await findTrainByIdForActor(trainId, actor);
  if (!train) {
    return null;
  }

  const filter: Filter<ITrain> = {
    _id: train._id,
    ...trainOwnerScope(actor),
  };
  const result = await trainCollection.updateOne(filter, {
    $set: { ...fields, updatedAt: new Date() },
  });

  if (result.matchedCount === 0) {
    return null;
  }

  return trainCollection.findOne(filter);
}

export async function deleteTrain(
  trainId: string,
  actor: TrainActor,
): Promise<"deleted" | "not-found" | "has-bookings"> {
  const session = db.client.startSession();
  let outcome: "deleted" | "not-found" | "has-bookings" = "not-found";

  try {
    await session.withTransaction(async () => {
      const train = await findTrainByIdForActor(trainId, actor, session);

      if (!train) {
        outcome = "not-found";
        return;
      }

      const objectId =
        train._id instanceof ObjectId ? train._id : new ObjectId(trainId);
      const booking = await bookingCollection.findOne(
        { trainId: { $in: [objectId, trainId] } },
        { session, projection: { _id: 1 } },
      );

      if (!canDeleteTrain(train, Boolean(booking))) {
        outcome = "has-bookings";
        return;
      }

      const result = await trainCollection.deleteOne(
        { _id: train._id, ...trainOwnerScope(actor) },
        { session },
      );
      outcome = result.deletedCount === 1 ? "deleted" : "not-found";
    });
  } finally {
    await session.endSession();
  }

  return outcome;
}

export async function ensureTrainIndexes(): Promise<void> {
  await trainCollection.createIndex({ createdBy: 1, createdAt: -1 });
}
