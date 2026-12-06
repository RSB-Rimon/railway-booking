import { apiBaseUrl } from "@/lib/api-config"

export interface PublicTrain {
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
  advisory: true
}

export type TrainCatalogResult =
  | { kind: "loaded"; trains: PublicTrain[] }
  | { kind: "error" }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isPublicTrain(value: unknown): value is PublicTrain {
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
    Number.isSafeInteger(value.remainingSeats) &&
    value.remainingSeats >= 0 &&
    value.remainingSeats <= 100 &&
    value.advisory === true
  )
}

function isTrainCatalogResponse(
  value: unknown
): value is { data: PublicTrain[] } {
  return (
    isRecord(value) &&
    Array.isArray(value.data) &&
    value.data.every(isPublicTrain)
  )
}

export async function searchTrainCatalog(
  origin: string,
  destination: string
): Promise<TrainCatalogResult> {
  const normalizedOrigin = origin.trim()
  const normalizedDestination = destination.trim()
  const searchParams = new URLSearchParams()
  if (normalizedOrigin) {
    searchParams.set("origin", normalizedOrigin)
  }
  if (normalizedDestination) {
    searchParams.set("destination", normalizedDestination)
  }
  const query = searchParams.toString()

  let response: Response

  try {
    response = await fetch(
      `${apiBaseUrl}/api/v1/trains${query ? `?${query}` : ""}`,
      {
        cache: "no-store",
      }
    )
  } catch (error) {
    console.error("Train catalog request failed", error)
    return { kind: "error" }
  }

  if (!response.ok) {
    console.error("Train catalog request failed", {
      status: response.status,
    })
    return { kind: "error" }
  }

  let body: unknown
  try {
    body = await response.json()
  } catch (error) {
    console.error("Train catalog response was not valid JSON", error)
    return { kind: "error" }
  }

  if (!isTrainCatalogResponse(body)) {
    console.error("Train catalog response had an invalid shape")
    return { kind: "error" }
  }

  return { kind: "loaded", trains: body.data }
}
