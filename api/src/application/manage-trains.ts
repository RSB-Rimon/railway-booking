import {
  parseCreateTrainInput,
  parseUpdateTrainInput,
  type TrainSearchCriteria,
  toManagedTrain,
  type ManagedTrain,
  type TrainActor,
  type TrainInputResult,
} from "../modules/train/train.domain.ts";
import {
  deleteTrain as deleteTrainRecord,
  findCatalogTrains,
  findManagedTrains,
  insertTrain,
  updateTrain as updateTrainRecord,
} from "../modules/train/train.repository.ts";
import type { ITrain } from "../modules/train/train.model.ts";

export type CreateTrainResult =
  | { kind: "created"; train: ManagedTrain }
  | { kind: "validation-error" }
  | { kind: "capacity-change-forbidden" };

export type UpdateTrainResult =
  | { kind: "updated"; train: ManagedTrain }
  | { kind: "not-found" }
  | { kind: "invalid-id" }
  | { kind: "validation-error" }
  | { kind: "capacity-change-forbidden" };

export type DeleteTrainResult =
  | { kind: "deleted" }
  | { kind: "not-found" }
  | { kind: "has-bookings" }
  | { kind: "invalid-id" };

export interface TrainPage {
  data: ManagedTrain[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
  };
}

function isValidTrainId(trainId: string): boolean {
  return /^[a-fA-F0-9]{24}$/.test(trainId);
}

function mapInputError<T>(
  result: Exclude<TrainInputResult<T>, { kind: "valid" }>,
): { kind: "validation-error" } | { kind: "capacity-change-forbidden" } {
  return result;
}

export async function createTrain(
  actor: TrainActor,
  input: unknown,
): Promise<CreateTrainResult> {
  const parsed = parseCreateTrainInput(input);
  if (parsed.kind !== "valid") {
    return mapInputError(parsed);
  }

  const now = new Date();
  const train = await insertTrain({
    ...parsed.value,
    timezone: "Asia/Dhaka",
    capacity: 100,
    confirmedCount: 0,
    createdBy: actor.userId,
    createdAt: now,
    updatedAt: now,
  });

  return { kind: "created", train: toManagedTrain(train) };
}

export async function listManagedTrains(
  actor: TrainActor,
  page: number,
  pageSize: number,
): Promise<TrainPage> {
  const { trains, totalItems } = await findManagedTrains(actor, page, pageSize);
  const totalPages = Math.ceil(totalItems / pageSize);

  return {
    data: trains.map(toManagedTrain),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
      hasNext: page < totalPages,
    },
  };
}

export async function listCatalogTrains(
  criteria: TrainSearchCriteria,
): Promise<ITrain[]> {
  return findCatalogTrains(criteria);
}

export async function updateTrain(
  actor: TrainActor,
  trainId: string,
  input: unknown,
): Promise<UpdateTrainResult> {
  if (!isValidTrainId(trainId)) {
    return { kind: "invalid-id" };
  }

  const parsed = parseUpdateTrainInput(input);
  if (parsed.kind !== "valid") {
    return mapInputError(parsed);
  }

  const train = await updateTrainRecord(trainId, actor, parsed.value);

  return train
    ? { kind: "updated", train: toManagedTrain(train) }
    : { kind: "not-found" };
}

export async function deleteTrain(
  actor: TrainActor,
  trainId: string,
): Promise<DeleteTrainResult> {
  if (!isValidTrainId(trainId)) {
    return { kind: "invalid-id" };
  }

  const result = await deleteTrainRecord(trainId, actor);
  if (result === "deleted") {
    return { kind: "deleted" };
  }
  if (result === "has-bookings") {
    return { kind: "has-bookings" };
  }
  return { kind: "not-found" };
}
