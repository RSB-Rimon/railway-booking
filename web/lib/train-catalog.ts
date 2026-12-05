import { apiBaseUrl } from "@/lib/api-config"

interface TrainCatalogResponse {
  data: { id: string }[]
}

export type TrainCatalogCountResult =
  | { kind: "loaded"; count: number }
  | { kind: "error" }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isTrainCatalogResponse(
  value: unknown
): value is TrainCatalogResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.data) &&
    value.data.every(
      (train) => isRecord(train) && typeof train.id === "string"
    )
  )
}

export async function getTrainCatalogCount(): Promise<TrainCatalogCountResult> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/api/v1/trains`, {
      cache: "no-store",
    })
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

  return { kind: "loaded", count: body.data.length }
}
