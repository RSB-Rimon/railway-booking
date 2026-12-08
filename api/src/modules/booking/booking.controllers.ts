import { randomUUID } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import { createBooking } from "../../application/create-booking.ts";
import { getBooking } from "../../application/get-booking.ts";
import { auth } from "../identity/auth.ts";

function sendError(
  response: Response,
  requestId: string,
  status: number,
  code: string,
  message: string,
) {
  response.setHeader("X-Request-Id", requestId).status(status).json({
    error: { code, message, requestId },
  });
}

async function getBookingById(request: Request, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    if (!session) {
      sendError(
        response,
        requestId,
        401,
        "UNAUTHENTICATED",
        "A valid session is required.",
      );
      return;
    }

    const role = session.user.role;
    if (role !== "PASSENGER" && role !== "OPERATOR" && role !== "ADMIN") {
      sendError(
        response,
        requestId,
        403,
        "FORBIDDEN",
        "You are not allowed to view this booking.",
      );
      return;
    }

    const bookingId = request.params.bookingId;
    if (typeof bookingId !== "string") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide a valid booking ID.",
      );
      return;
    }

    const result = await getBooking(bookingId, session.user.id, role);
    if (result.kind === "invalid-id") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide a valid booking ID.",
      );
      return;
    }
    if (result.kind === "not-found") {
      sendError(
        response,
        requestId,
        404,
        "NOT_FOUND",
        "The requested booking was not found.",
      );
      return;
    }

    response
      .setHeader("X-Request-Id", requestId)
      .status(200)
      .json(result.booking);
  } catch (error) {
    console.error("Booking lookup failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

async function postBooking(request: Request, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    if (!session) {
      sendError(
        response,
        requestId,
        401,
        "UNAUTHENTICATED",
        "A valid session is required.",
      );
      return;
    }
    if (session.user.role !== "PASSENGER") {
      sendError(
        response,
        requestId,
        403,
        "FORBIDDEN",
        "Only a Passenger can create a booking.",
      );
      return;
    }

    const idempotencyKey = request.get("Idempotency-Key") ?? "";
    const result = await createBooking(
      session.user.id,
      request.body,
      idempotencyKey,
    );

    if (result.kind === "validation-error") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide a valid train, quantity, passenger names, and UUIDv4 Idempotency-Key.",
      );
      return;
    }
    if (result.kind === "idempotency-key-reuse") {
      sendError(
        response,
        requestId,
        409,
        "IDEMPOTENCY_KEY_REUSE",
        "This Idempotency-Key was already used with different booking details.",
      );
      return;
    }
    if (result.kind === "train-not-found") {
      sendError(
        response,
        requestId,
        404,
        "NOT_FOUND",
        "The requested train was not found.",
      );
      return;
    }
    if (result.kind === "quantity-exceeds-availability") {
      sendError(
        response,
        requestId,
        409,
        "QUANTITY_EXCEEDS_AVAILABILITY",
        "The requested quantity exceeds the currently available seats.",
      );
      return;
    }

    response.setHeader("X-Request-Id", requestId);
    if (result.kind === "replayed") {
      response.setHeader("Idempotency-Replayed", "true");
    }
    response.status(201).json({ booking: result.booking });
  } catch (error) {
    console.error("Booking creation failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

export default { getBookingById, postBooking };
