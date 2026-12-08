import type { ObjectId } from "mongodb";

export type BookingStatus = "UNPAID" | "CONFIRMED" | "PAID_UNCONFIRMED";

export interface BookingTicket {
  passengerName: string;
}

export interface IBooking {
  _id: ObjectId;
  userId: string;
  trainId: ObjectId;
  providerTransactionId: string;
  idempotencyKey: string;
  status: BookingStatus;
  quantity: number;
  tickets: BookingTicket[];
  totalPaid?: {
    amountMinor: number;
    currency: "BDT";
  } | null;
  bookingReference?: string | null;
  paymentSucceededAt?: Date | null;
  confirmedAt?: Date | null;
  refundNotice?: {
    code: "REFUND_48H";
    shownAt: Date;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NewBooking = Omit<IBooking, "_id">;
