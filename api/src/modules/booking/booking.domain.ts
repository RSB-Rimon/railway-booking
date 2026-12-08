import type { ObjectId } from "mongodb";

import type { BookingTicket, IBooking, NewBooking } from "./booking.model.ts";

export interface CreateBookingInput {
  trainId: string;
  quantity: number;
  passengerNames: string[];
}

export type CreateBookingInputResult =
  { kind: "valid"; value: CreateBookingInput } | { kind: "validation-error" };

export interface BookingResponse {
  id: string;
  status: IBooking["status"];
  quantity: number;
  trainId: string;
  tickets: BookingTicket[];
  createdAt: string;
}

export type BookingViewerRole = "PASSENGER" | "OPERATOR" | "ADMIN";

export interface BookingDetailResponse {
  id: string;
  userId: string;
  trainId: string;
  status: IBooking["status"];
  quantity: number;
  tickets: BookingTicket[];
  bookingReference: string | null;
  totalPaid: IBooking["totalPaid"];
  refundNotice: {
    code: "REFUND_48H";
    message: string;
  } | null;
  confirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function isBookingId(value: string): boolean {
  return /^[a-fA-F0-9]{24}$/.test(value);
}

export function bookingViewerFilter(
  role: BookingViewerRole,
  userId: string,
): { userId?: string } {
  return role === "PASSENGER" ? { userId } : {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseCreateBookingInput(
  value: unknown,
): CreateBookingInputResult {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 3 ||
    !Object.hasOwn(value, "trainId") ||
    !Object.hasOwn(value, "quantity") ||
    !Object.hasOwn(value, "passengerNames")
  ) {
    return { kind: "validation-error" };
  }

  if (
    typeof value.trainId !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(value.trainId) ||
    typeof value.quantity !== "number" ||
    !Number.isSafeInteger(value.quantity) ||
    value.quantity < 1 ||
    value.quantity > 100 ||
    !Array.isArray(value.passengerNames) ||
    value.passengerNames.length !== value.quantity
  ) {
    return { kind: "validation-error" };
  }

  const passengerNames: string[] = [];
  for (const name of value.passengerNames) {
    if (typeof name !== "string" || name.trim().length === 0) {
      return { kind: "validation-error" };
    }
    passengerNames.push(name.trim());
  }

  return {
    kind: "valid",
    value: {
      trainId: value.trainId.toLowerCase(),
      quantity: value.quantity,
      passengerNames,
    },
  };
}

export function isSameBookingRequest(
  booking: Pick<IBooking, "trainId" | "quantity" | "tickets">,
  input: CreateBookingInput,
): boolean {
  return (
    booking.trainId.toString() === input.trainId &&
    booking.quantity === input.quantity &&
    booking.tickets.length === input.passengerNames.length &&
    booking.tickets.every(
      (ticket, index) => ticket.passengerName === input.passengerNames[index],
    )
  );
}

export function createBookingRecord({
  userId,
  trainId,
  input,
  idempotencyKey,
  providerTransactionId,
  now,
}: {
  userId: string;
  trainId: ObjectId;
  input: CreateBookingInput;
  idempotencyKey: string;
  providerTransactionId: string;
  now: Date;
}): NewBooking {
  return {
    userId,
    trainId,
    providerTransactionId,
    idempotencyKey,
    status: "UNPAID",
    quantity: input.quantity,
    tickets: input.passengerNames.map((passengerName) => ({ passengerName })),
    createdAt: now,
    updatedAt: now,
  };
}

export function toBookingResponse(booking: IBooking): BookingResponse {
  return {
    id: booking._id.toString(),
    status: booking.status,
    quantity: booking.quantity,
    trainId: booking.trainId.toString(),
    tickets: booking.tickets.map(({ passengerName }) => ({ passengerName })),
    createdAt: booking.createdAt.toISOString(),
  };
}

export function toBookingDetailResponse(
  booking: IBooking,
): BookingDetailResponse {
  return {
    id: booking._id.toString(),
    userId: booking.userId,
    trainId: booking.trainId.toString(),
    status: booking.status,
    quantity: booking.quantity,
    tickets: booking.tickets.map(({ passengerName }) => ({ passengerName })),
    bookingReference: booking.bookingReference ?? null,
    totalPaid: booking.totalPaid ?? null,
    refundNotice: booking.refundNotice
      ? {
          code: booking.refundNotice.code,
          message:
            "Ticket is not available anymore. Your money will be refunded in 48 hours.",
        }
      : null,
    confirmedAt: booking.confirmedAt?.toISOString() ?? null,
    createdAt: booking.createdAt.toISOString(),
    updatedAt: booking.updatedAt.toISOString(),
  };
}
