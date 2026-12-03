import { createAuthClient } from "better-auth/react"

export const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
})
