import type { ITrain, IMoney, TrainEditableFields } from "./train.model.ts";

export interface TrainActor {
  userId: string;
  role: "OPERATOR" | "ADMIN";
}

export interface TrainSearchCriteria {
  origin?: string;
  destination?: string;
}

export function trainSearchPattern(value: string): RegExp {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "i");
}

export type TrainSearchCriteriaResult =
  | { kind: "valid"; value: TrainSearchCriteria }
  | { kind: "validation-error" };

export type TrainInputResult<T> =
  | { kind: "valid"; value: T }
  | { kind: "validation-error" }
  | { kind: "capacity-change-forbidden" };

const textFields = [
  "name",
  "number",
  "origin",
  "destination",
  "departureTime",
  "arrivalTime",
] as const;

const editableFields = [...textFields, "fare"] as const;
const editableFieldSet: ReadonlySet<string> = new Set(editableFields);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseTrainSearchCriteria(
  value: unknown,
): TrainSearchCriteriaResult {
  if (!isRecord(value)) {
    return { kind: "validation-error" };
  }
  if (
    Object.keys(value).some(
      (key) => key !== "origin" && key !== "destination",
    )
  ) {
    return { kind: "validation-error" };
  }

  const criteria: TrainSearchCriteria = {};

  for (const field of ["origin", "destination"] as const) {
    const rawValue = value[field];
    if (rawValue === undefined) {
      continue;
    }
    if (typeof rawValue !== "string") {
      return { kind: "validation-error" };
    }

    const normalizedValue = rawValue.trim();
    if (normalizedValue) {
      criteria[field] = normalizedValue;
    }
  }

  return { kind: "valid", value: criteria };
}

function parseTextFields(
  body: Record<string, unknown>,
  partial: boolean,
): TrainInputResult<Partial<TrainEditableFields>> {
  const parsed: Partial<Record<(typeof textFields)[number], string>> = {};

  for (const field of textFields) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        return { kind: "validation-error" };
      }
      continue;
    }

    const value = body[field];
    if (typeof value !== "string" || value.trim().length === 0) {
      return { kind: "validation-error" };
    }

    parsed[field] = value.trim();
  }

  if (!partial && !Object.hasOwn(body, "fare")) {
    return { kind: "validation-error" };
  }

  return { kind: "valid", value: parsed };
}

function parseFare(value: unknown): IMoney | null {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 2 ||
    !Object.hasOwn(value, "amountMinor") ||
    !Object.hasOwn(value, "currency") ||
    typeof value.amountMinor !== "number" ||
    !Number.isSafeInteger(value.amountMinor) ||
    value.amountMinor < 0 ||
    value.currency !== "BDT"
  ) {
    return null;
  }

  return {
    amountMinor: value.amountMinor,
    currency: "BDT",
  };
}

function parseTrainFields(
  value: unknown,
  partial: boolean,
): TrainInputResult<Partial<TrainEditableFields>> {
  if (!isRecord(value)) {
    return { kind: "validation-error" };
  }

  if (
    Object.hasOwn(value, "capacity") ||
    Object.hasOwn(value, "confirmedCount")
  ) {
    return { kind: "capacity-change-forbidden" };
  }

  if (Object.keys(value).some((key) => !editableFieldSet.has(key))) {
    return { kind: "validation-error" };
  }

  const textResult = parseTextFields(value, partial);
  if (textResult.kind !== "valid") {
    return textResult;
  }

  const fields: Partial<TrainEditableFields> = { ...textResult.value };
  if (Object.hasOwn(value, "fare")) {
    const fare = parseFare(value.fare);
    if (!fare) {
      return { kind: "validation-error" };
    }
    fields.fare = fare;
  } else if (!partial) {
    return { kind: "validation-error" };
  }

  if (Object.keys(fields).length === 0) {
    return { kind: "validation-error" };
  }

  return { kind: "valid", value: fields };
}

export function parseCreateTrainInput(
  value: unknown,
): TrainInputResult<TrainEditableFields> {
  const parsed = parseTrainFields(value, false);
  if (parsed.kind !== "valid") {
    return parsed;
  }

  const {
    name,
    number,
    origin,
    destination,
    departureTime,
    arrivalTime,
    fare,
  } = parsed.value;

  if (
    !name ||
    !number ||
    !origin ||
    !destination ||
    !departureTime ||
    !arrivalTime ||
    !fare
  ) {
    return { kind: "validation-error" };
  }

  return {
    kind: "valid",
    value: {
      name,
      number,
      origin,
      destination,
      departureTime,
      arrivalTime,
      fare,
    },
  };
}

export function parseUpdateTrainInput(
  value: unknown,
): TrainInputResult<Partial<TrainEditableFields>> {
  return parseTrainFields(value, true);
}

export function trainOwnerScope(
  actor: TrainActor,
): { createdBy: string } | Record<string, never> {
  return actor.role === "OPERATOR" ? { createdBy: actor.userId } : {};
}

export function canDeleteTrain(
  train: Pick<ITrain, "confirmedCount">,
  hasBookings: boolean,
): boolean {
  return train.confirmedCount === 0 && !hasBookings;
}

export interface ManagedTrain {
  id: string;
  name: string;
  number: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  timezone: "Asia/Dhaka";
  fare: IMoney;
  capacity: 100;
  remainingSeats: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

function toISOString(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) {
    throw new Error("Stored train timestamp is invalid.");
  }
  return date.toISOString();
}

export function toManagedTrain(train: ITrain): ManagedTrain {
  return {
    id: train._id.toString(),
    name: train.name,
    number: train.number,
    origin: train.origin,
    destination: train.destination,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    timezone: train.timezone,
    fare: train.fare,
    capacity: 100,
    remainingSeats: 100 - train.confirmedCount,
    createdBy: train.createdBy ?? null,
    createdAt: toISOString(train.createdAt),
    updatedAt: toISOString(train.updatedAt),
  };
}
