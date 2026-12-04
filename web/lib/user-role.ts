export const USER_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const

export type UserRole = (typeof USER_ROLES)[number]

export function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    USER_ROLES.some((allowedRole) => allowedRole === value)
  )
}

export function isStaffRole(
  value: unknown
): value is Extract<UserRole, "OPERATOR" | "ADMIN"> {
  return value === "OPERATOR" || value === "ADMIN"
}
