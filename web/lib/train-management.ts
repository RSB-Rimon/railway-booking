import { apiBaseUrl } from "@/lib/api-config"

export interface ManagedTrain {
  id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  timezone: "Asia/Dhaka"
  fare: { amountMinor: number; currency: "BDT" }
  capacity: 100
  remainingSeats: number
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

export interface TrainPageResponse {
  data: ManagedTrain[]
  pagination: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNext: boolean
  }
}

export const trainEndpoint = `${apiBaseUrl}/api/v1/trains`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function isManagedTrain(value: unknown): value is ManagedTrain {
  if (!isRecord(value) || !isRecord(value.fare)) {
    return false
  }

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.number === "string" &&
    typeof value.origin === "string" &&
    typeof value.destination === "string" &&
    typeof value.departureTime === "string" &&
    typeof value.arrivalTime === "string" &&
    value.timezone === "Asia/Dhaka" &&
    Number.isSafeInteger(value.fare.amountMinor) &&
    value.fare.currency === "BDT" &&
    value.capacity === 100 &&
    typeof value.remainingSeats === "number" &&
    (typeof value.createdBy === "string" || value.createdBy === null) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  )
}

export function isTrainPageResponse(value: unknown): value is TrainPageResponse {
  if (
    !isRecord(value) ||
    !Array.isArray(value.data) ||
    !isRecord(value.pagination)
  ) {
    return false
  }

  return (
    value.data.every(isManagedTrain) &&
    typeof value.pagination.page === "number" &&
    typeof value.pagination.pageSize === "number" &&
    typeof value.pagination.totalItems === "number" &&
    typeof value.pagination.totalPages === "number" &&
    typeof value.pagination.hasNext === "boolean"
  )
}

function getApiErrorMessage(value: unknown): string | null {
  if (!isRecord(value) || !isRecord(value.error)) {
    return null
  }

  return typeof value.error.message === "string" ? value.error.message : null
}

export async function readTrainJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch (error) {
    console.error("Train API response was not valid JSON", error)
    throw new Error("The server returned an invalid response.")
  }
}

export function getTrainFailureMessage(value: unknown, fallback: string) {
  return getApiErrorMessage(value) ?? fallback
}

export function trainFare(fare: ManagedTrain["fare"]) {
  return `BDT ${(fare.amountMinor / 100).toFixed(2)}`
}
