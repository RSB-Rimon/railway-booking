import { randomUUID } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import {
  createTrain,
  deleteTrain,
  listCatalogTrains,
  listManagedTrains,
  updateTrain,
} from "../../application/manage-trains.ts";
import { auth } from "../identity/auth.ts";
import {
  parseTrainSearchCriteria,
  type TrainActor,
} from "./train.domain.ts";

interface TrainParams {
  trainId: string;
}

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

async function getStaffActor(
  request: { headers: Request["headers"] },
  response: Response,
  requestId: string,
): Promise<TrainActor | null> {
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
    return null;
  }

  const role = session.user.role;
  if (role !== "OPERATOR" && role !== "ADMIN") {
    sendError(
      response,
      requestId,
      403,
      "FORBIDDEN",
      "Only an Operator or Admin can manage trains.",
    );
    return null;
  }

  return { userId: session.user.id, role };
}

function parsePageNumber(value: unknown, fallback: number, maximum?: number) {
  if (value === undefined) {
    return fallback;
  }

  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || (maximum && number > maximum)) {
    return null;
  }

  return number;
}

async function getCatalogTrains(request: Request, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const parsedCriteria = parseTrainSearchCriteria(request.query);
    if (parsedCriteria.kind !== "valid") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide non-empty origin and destination values.",
      );
      return;
    }

    const trains = await listCatalogTrains(parsedCriteria.value);
    response.setHeader("X-Request-Id", requestId).json({
      data: trains.map((train) => ({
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
        advisory: true,
      })),
    });
  } catch (error) {
    console.error("Train catalog read failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

async function getManagedTrains(request: Request, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const actor = await getStaffActor(request, response, requestId);
    if (!actor) {
      return;
    }

    const page = parsePageNumber(request.query.page, 1);
    const pageSize = parsePageNumber(request.query.pageSize, 20, 100);
    if (page === null || pageSize === null) {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Page must be a positive integer and pageSize must be between 1 and 100.",
      );
      return;
    }

    const result = await listManagedTrains(actor, page, pageSize);
    response.setHeader("X-Request-Id", requestId).json(result);
  } catch (error) {
    console.error("Managed train list failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

async function postTrain(request: Request, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const actor = await getStaffActor(request, response, requestId);
    if (!actor) {
      return;
    }

    const result = await createTrain(actor, request.body);
    if (result.kind === "capacity-change-forbidden") {
      sendError(
        response,
        requestId,
        403,
        "CAPACITY_CHANGE_FORBIDDEN",
        "Train capacity and confirmed count are server-managed.",
      );
      return;
    }
    if (result.kind === "validation-error") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide valid train details and fare.",
      );
      return;
    }

    response
      .setHeader("X-Request-Id", requestId)
      .status(201)
      .json(result.train);
  } catch (error) {
    console.error("Train creation failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

async function patchTrain(request: Request<TrainParams>, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const actor = await getStaffActor(request, response, requestId);
    if (!actor) {
      return;
    }

    const result = await updateTrain(
      actor,
      request.params.trainId,
      request.body,
    );

    if (result.kind === "invalid-id") {
      sendError(
        response,
        requestId,
        400,
        "INVALID_REQUEST",
        "Invalid train ID.",
      );
      return;
    }
    if (result.kind === "not-found") {
      sendError(
        response,
        requestId,
        404,
        "NOT_FOUND",
        "The requested train was not found.",
      );
      return;
    }
    if (result.kind === "capacity-change-forbidden") {
      sendError(
        response,
        requestId,
        403,
        "CAPACITY_CHANGE_FORBIDDEN",
        "Train capacity and confirmed count are server-managed.",
      );
      return;
    }
    if (result.kind === "validation-error") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide at least one valid train field.",
      );
      return;
    }

    response.setHeader("X-Request-Id", requestId).json(result.train);
  } catch (error) {
    console.error("Train update failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

async function removeTrain(request: Request<TrainParams>, response: Response) {
  const requestId = `req_${randomUUID()}`;

  try {
    const actor = await getStaffActor(request, response, requestId);
    if (!actor) {
      return;
    }

    const result = await deleteTrain(actor, request.params.trainId);
    if (result.kind === "invalid-id") {
      sendError(
        response,
        requestId,
        400,
        "INVALID_REQUEST",
        "Invalid train ID.",
      );
      return;
    }
    if (result.kind === "not-found") {
      sendError(
        response,
        requestId,
        404,
        "NOT_FOUND",
        "The requested train was not found.",
      );
      return;
    }
    if (result.kind === "has-bookings") {
      sendError(
        response,
        requestId,
        409,
        "TRAIN_HAS_BOOKINGS",
        "A train with booking history cannot be deleted.",
      );
      return;
    }

    response.setHeader("X-Request-Id", requestId).status(204).end();
  } catch (error) {
    console.error("Train deletion failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}

export default {
  getCatalogTrains,
  getManagedTrains,
  postTrain,
  patchTrain,
  removeTrain,
};
