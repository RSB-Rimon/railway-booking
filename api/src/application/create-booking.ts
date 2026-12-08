import { randomUUID } from "node:crypto";
import { MongoServerError, ObjectId } from "mongodb";

import {
  createBookingRecord,
  isSameBookingRequest,
  parseCreateBookingInput,
  toBookingResponse,
  type BookingResponse,
} from "../modules/booking/booking.domain.ts";
import {
  findBookingByIdempotencyKey,
  findTrainForBooking,
  insertBooking,
} from "../modules/booking/booking.repository.ts";

export type CreateBookingResult =
  | { kind: "created" | "replayed"; booking: BookingResponse }
  | { kind: "validation-error" }
  | { kind: "idempotency-key-reuse" }
  | { kind: "train-not-found" }
  | { kind: "quantity-exceeds-availability" };

function isUuidV4(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function createBooking(
  userId: string,
  input: unknown,
  idempotencyKey: string,
): Promise<CreateBookingResult> {
  const parsed = parseCreateBookingInput(input);
  if (!isUuidV4(idempotencyKey) || parsed.kind !== "valid") {
    return { kind: "validation-error" };
  }

  const existing = await findBookingByIdempotencyKey(userId, idempotencyKey);
  if (existing) {
    return isSameBookingRequest(existing, parsed.value)
      ? { kind: "replayed", booking: toBookingResponse(existing) }
      : { kind: "idempotency-key-reuse" };
  }

  const train = await findTrainForBooking(parsed.value.trainId);
  if (!train) {
    return { kind: "train-not-found" };
  }
  if (parsed.value.quantity > train.remainingSeats) {
    return { kind: "quantity-exceeds-availability" };
  }

  const now = new Date();
  const booking = createBookingRecord({
    userId,
    trainId: new ObjectId(parsed.value.trainId),
    input: parsed.value,
    idempotencyKey,
    providerTransactionId: `txn_${randomUUID()}`,
    now,
  });

  try {
    const inserted = await insertBooking(booking);
    return { kind: "created", booking: toBookingResponse(inserted) };
  } catch (error) {
    if (!(error instanceof MongoServerError) || error.code !== 11000) {
      throw error;
    }

    const duplicate = await findBookingByIdempotencyKey(userId, idempotencyKey);
    if (!duplicate) {
      throw error;
    }

    return isSameBookingRequest(duplicate, parsed.value)
      ? { kind: "replayed", booking: toBookingResponse(duplicate) }
      : { kind: "idempotency-key-reuse" };
  }
}
