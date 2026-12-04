import { createAuthClient } from "better-auth/react"

import { apiBaseUrl } from "./api-config"

export { apiBaseUrl }

export const authClient = createAuthClient({
  baseURL: apiBaseUrl,
})
