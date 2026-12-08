import { ObjectId } from "mongodb";

import {
  bookingViewerFilter,
  isBookingId,
  toBookingDetailResponse,
  type BookingDetailResponse,
  type BookingViewerRole,
} from "../modules/booking/booking.domain.ts";
import { findBookingById } from "../modules/booking/booking.repository.ts";

export type GetBookingResult =
  | { kind: "found"; booking: BookingDetailResponse }
  | { kind: "invalid-id" }
  | { kind: "not-found" };

export async function getBooking(
  bookingId: string,
  userId: string,
  role: BookingViewerRole,
): Promise<GetBookingResult> {
  if (!isBookingId(bookingId)) {
    return { kind: "invalid-id" };
  }

  const booking = await findBookingById(
    new ObjectId(bookingId),
    bookingViewerFilter(role, userId),
  );
  if (!booking) {
    return { kind: "not-found" };
  }

  return { kind: "found", booking: toBookingDetailResponse(booking) };
}
