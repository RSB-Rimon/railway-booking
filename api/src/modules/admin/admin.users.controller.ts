import { randomUUID } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";

import { changeUserRole } from "../../application/change-user-role.ts";
import { auth } from "../identity/auth.ts";

interface UserRoleParams {
  userId: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sendError(
  response: Response,
  requestId: string,
  status: number,
  code: string,
  message: string,
) {
  response.status(status).json({
    error: { code, message, requestId },
  });
}

export async function changeUserRoleHandler(
  request: Request<UserRoleParams>,
  response: Response,
) {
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

    if (session.user.role !== "ADMIN") {
      sendError(
        response,
        requestId,
        403,
        "FORBIDDEN",
        "Only an Admin can change user roles.",
      );
      return;
    }

    const body: unknown = request.body;
    if (
      !isRecord(body) ||
      Object.keys(body).length !== 1 ||
      !Object.hasOwn(body, "role")
    ) {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Provide only a valid role.",
      );
      return;
    }

    const userId = request.params.userId;
    if (userId.trim().length === 0) {
      sendError(
        response,
        requestId,
        400,
        "INVALID_REQUEST",
        "A user ID is required.",
      );
      return;
    }

    const result = await changeUserRole(userId, body.role);

    if (result.kind === "invalid-role") {
      sendError(
        response,
        requestId,
        400,
        "VALIDATION_ERROR",
        "Role must be PASSENGER, OPERATOR, or ADMIN.",
      );
      return;
    }

    if (result.kind === "not-found") {
      sendError(
        response,
        requestId,
        404,
        "NOT_FOUND",
        "The requested user was not found.",
      );
      return;
    }

    response.status(200).json(result.user);
  } catch (error) {
    console.error("User role update failed", { requestId, error });
    sendError(
      response,
      requestId,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }
}
