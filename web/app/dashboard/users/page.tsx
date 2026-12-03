"use client"

import { useState, type FormEvent } from "react"

import { apiBaseUrl } from "@/lib/auth-client"

const roles = ["PASSENGER", "OPERATOR", "ADMIN"] as const
type UserRole = (typeof roles)[number]

interface ManagedUser {
  id: string
  name: string
  email: string
  role: UserRole
}

function isUserRole(value: string): value is UserRole {
  return roles.some((role) => role === value)
}

function isManagedUser(value: unknown): value is ManagedUser {
  if (typeof value !== "object" || value === null) {
    return false
  }

  const user = value as Record<string, unknown>
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.role === "string" &&
    isUserRole(user.role)
  )
}

function getApiErrorMessage(value: unknown) {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return null
  }

  const error = value.error
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message
  }

  return null
}

export default function UserRolesPage() {
  const [userId, setUserId] = useState("")
  const [role, setRole] = useState<UserRole | "">("")
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [updatedUser, setUpdatedUser] = useState<ManagedUser | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setUpdatedUser(null)
    setSaving(true)

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/v1/admin/users/${encodeURIComponent(userId.trim())}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        }
      )
      let responseBody: unknown

      try {
        responseBody = await response.json()
      } catch (error) {
        console.error("Role update response was not valid JSON", error)
        setErrorMessage("The server returned an invalid response.")
        return
      }

      if (!response.ok) {
        setErrorMessage(
          getApiErrorMessage(responseBody) ??
            `Role update failed (HTTP ${response.status}).`
        )
        return
      }

      if (!isManagedUser(responseBody)) {
        setErrorMessage("The server returned an unexpected user record.")
        return
      }

      setUpdatedUser(responseBody)
    } catch (error) {
      console.error("User role update request failed", error)
      setErrorMessage(
        "Could not reach the server. Check your connection and try again."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rb-dashboard-content">
      <header className="rb-dashboard-heading">
        <p>Administration / Users</p>
        <h1>User and role management</h1>
        <span>Assign one of the approved roles to an existing account.</span>
      </header>

      <section
        className="rb-role-management-panel"
        aria-labelledby="role-form-title"
      >
        <div className="rb-role-management-intro">
          <h2 id="role-form-title">Change a user&apos;s role</h2>
          <p>
            Enter the account&apos;s Better Auth user ID. User lookup is not
            available yet.
          </p>
        </div>

        <form className="rb-role-form" onSubmit={handleSubmit}>
          <label className="rb-role-field rb-role-field-user-id">
            <span>User ID</span>
            <input
              autoComplete="off"
              name="userId"
              onChange={(event) => setUserId(event.target.value)}
              placeholder="Paste the account user ID"
              required
              value={userId}
            />
          </label>

          <label className="rb-role-field">
            <span>New role</span>
            <select
              name="role"
              onChange={(event) =>
                setRole(
                  isUserRole(event.currentTarget.value)
                    ? event.currentTarget.value
                    : ""
                )
              }
              required
              value={role}
            >
              <option disabled value="">
                Select a role
              </option>
              {roles.map((userRole) => (
                <option key={userRole} value={userRole}>
                  {userRole.charAt(0) + userRole.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </label>

          {errorMessage ? (
            <p className="rb-role-message rb-role-error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {updatedUser ? (
            <p className="rb-role-message rb-role-success" role="status">
              {updatedUser.name} ({updatedUser.email}) now has the{" "}
              {updatedUser.role} role.
            </p>
          ) : null}

          <button className="rb-role-submit" disabled={saving} type="submit">
            {saving ? "Saving role..." : "Save role"}
          </button>
        </form>

        <p className="rb-role-access-note">
          This page is currently open. The API still allows role changes only
          for an authenticated Admin.
        </p>
      </section>
    </div>
  )
}
