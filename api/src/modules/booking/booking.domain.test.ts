import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ObjectId } from "mongodb";

import {
  bookingViewerFilter,
  createBookingRecord,
  isBookingId,
  isSameBookingRequest,
  parseCreateBookingInput,
  toBookingDetailResponse,
} from "./booking.domain.ts";

const trainId = "691f1c2a4f8e5b0012345678";

describe("booking domain", () => {
  it("accepts passenger names matching quantity and trims their values", () => {
    assert.deepEqual(
      parseCreateBookingInput({
        trainId,
        quantity: 2,
        passengerNames: [" Ayesha Rahman ", "Rahim Rahman"],
      }),
      {
        kind: "valid",
        value: {
          trainId,
          quantity: 2,
          passengerNames: ["Ayesha Rahman", "Rahim Rahman"],
        },
      },
    );
  });

  it("rejects malformed, unauthorized, or mismatched booking data", () => {
    assert.equal(
      parseCreateBookingInput({
        trainId,
        quantity: 2,
        passengerNames: ["Ayesha Rahman"],
      }).kind,
      "validation-error",
    );
    assert.equal(
      parseCreateBookingInput({
        trainId,
        quantity: 1,
        passengerNames: [" "],
      }).kind,
      "validation-error",
    );
    assert.equal(
      parseCreateBookingInput({
        trainId,
        quantity: 1,
        passengerNames: ["Ayesha Rahman"],
        userId: "client-user",
      }).kind,
      "validation-error",
    );
    assert.equal(
      parseCreateBookingInput({
        trainId,
        quantity: 1,
        passengerNames: ["Ayesha Rahman"],
        status: "CONFIRMED",
      }).kind,
      "validation-error",
    );
  });

  it("creates an unpaid record with server-owned identity and timestamps", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    const parsed = parseCreateBookingInput({
      trainId,
      quantity: 1,
      passengerNames: ["Ayesha Rahman"],
    });
    assert.equal(parsed.kind, "valid");
    if (parsed.kind !== "valid") {
      return;
    }

    const booking = createBookingRecord({
      userId: "session-user",
      trainId: new ObjectId(trainId),
      input: parsed.value,
      idempotencyKey: "idempotency-key",
      providerTransactionId: "txn_id",
      now,
    });

    assert.equal(booking.userId, "session-user");
    assert.equal(booking.status, "UNPAID");
    assert.equal(booking.quantity, booking.tickets.length);
    assert.equal(booking.createdAt, now);
    assert.equal(booking.updatedAt, now);
    assert.equal("totalPaid" in booking, false);
  });

  it("compares idempotent requests using the stored ticket names", () => {
    const trainObjectId = new ObjectId(trainId);
    const booking = {
      trainId: trainObjectId,
      quantity: 2,
      tickets: [
        { passengerName: "Ayesha Rahman" },
        { passengerName: "Rahim Rahman" },
      ],
    };

    assert.equal(
      isSameBookingRequest(booking, {
        trainId,
        quantity: 2,
        passengerNames: ["Ayesha Rahman", "Rahim Rahman"],
      }),
      true,
    );
    assert.equal(
      isSameBookingRequest(booking, {
        trainId,
        quantity: 2,
        passengerNames: ["Ayesha Rahman", "Nusrat Rahman"],
      }),
      false,
    );
  });

  it("validates booking IDs and scopes Passenger reads to their own records", () => {
    assert.equal(isBookingId(trainId), true);
    assert.equal(isBookingId("not-an-id"), false);
    assert.deepEqual(bookingViewerFilter("PASSENGER", "passenger-1"), {
      userId: "passenger-1",
    });
    assert.deepEqual(bookingViewerFilter("OPERATOR", "operator-1"), {});
  });

  it("serializes booking details for the authorized review page", () => {
    const now = new Date("2026-12-08T12:00:00.000Z");
    const parsed = parseCreateBookingInput({
      trainId,
      quantity: 1,
      passengerNames: ["Ayesha Rahman"],
    });
    assert.equal(parsed.kind, "valid");
    if (parsed.kind !== "valid") {
      return;
    }

    const booking = {
      ...createBookingRecord({
        userId: "session-user",
        trainId: new ObjectId(trainId),
        input: parsed.value,
        idempotencyKey: "idempotency-key",
        providerTransactionId: "txn_id",
        now,
      }),
      _id: new ObjectId("691f1c2a4f8e5b0012345679"),
    };

    assert.deepEqual(toBookingDetailResponse(booking), {
      id: "691f1c2a4f8e5b0012345679",
      userId: "session-user",
      trainId,
      status: "UNPAID",
      quantity: 1,
      tickets: [{ passengerName: "Ayesha Rahman" }],
      bookingReference: null,
      totalPaid: null,
      refundNotice: null,
      confirmedAt: null,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
  });
});
