import { cache } from "react"
import { cookies } from "next/headers"

import { apiBaseUrl } from "./api-config"
import { isUserRole, type UserRole } from "./user-role"

export interface SessionUser {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const cookieHeader = (await cookies()).toString()
  if (!cookieHeader) {
    return null
  }

  const response = await fetch(`${apiBaseUrl}/api/auth/get-session`, {
    headers: { cookie: cookieHeader },
    cache: "no-store",
  })

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw new Error(`Session validation failed with HTTP ${response.status}.`)
  }

  const payload: unknown = await response.json()
  if (payload === null) {
    return null
  }

  if (!isRecord(payload) || !isRecord(payload.user)) {
    throw new Error("Session validation returned an invalid response.")
  }

  const user = payload.user
  if (
    typeof user.id !== "string" ||
    typeof user.name !== "string" ||
    typeof user.email !== "string" ||
    !isUserRole(user.role) ||
    (user.image !== undefined &&
      user.image !== null &&
      typeof user.image !== "string")
  ) {
    throw new Error("Session validation returned invalid user data.")
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: typeof user.image === "string" ? user.image : null,
    role: user.role,
  }
})
