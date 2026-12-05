"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  RefreshCw,
  TrainFront,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import TrainForm from "@/components/dashboard/train-form"
import {
  getTrainFailureMessage,
  isTrainPageResponse,
  readTrainJson,
  trainEndpoint,
  trainFare,
  type ManagedTrain,
  type TrainPageResponse,
} from "@/lib/train-management"

const pageSize = 20

export default function TrainManagementPage() {
  const showToast = useToast()
  const [trains, setTrains] = useState<ManagedTrain[]>([])
  const [pagination, setPagination] = useState<TrainPageResponse["pagination"]>(
    {
      page: 1,
      pageSize,
      totalItems: 0,
      totalPages: 0,
      hasNext: false,
    }
  )
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [loading, setLoading] = useState(true)
  const [listError, setListError] = useState("")
  const [expandedTrainId, setExpandedTrainId] = useState<string | null>(null)
  const [editingTrainId, setEditingTrainId] = useState<string | null>(null)
  const [deleteCandidateId, setDeleteCandidateId] = useState<string | null>(
    null
  )
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<{
    trainId: string
    message: string
  } | null>(null)

  useEffect(() => {
    let active = true

    async function loadTrains() {
      setLoading(true)
      setListError("")

      try {
        const response = await fetch(
          `${trainEndpoint}/manage?page=${page}&pageSize=${pageSize}`,
          { credentials: "include" }
        )
        const body = await readTrainJson(response)

        if (!response.ok) {
          throw new Error(
            getTrainFailureMessage(
              body,
              `Could not load trains (HTTP ${response.status}).`
            )
          )
        }
        if (!isTrainPageResponse(body)) {
          throw new Error("The server returned an unexpected train list.")
        }

        if (active) {
          setTrains(body.data)
          setPagination(body.pagination)
        }
      } catch (error) {
        console.error("Train list request failed", error)
        if (active) {
          setListError(
            error instanceof Error
              ? error.message
              : "Could not load trains. Check your connection and try again."
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadTrains()
    return () => {
      active = false
    }
  }, [page, refreshKey])

  async function deleteTrain(train: ManagedTrain) {
    setDeletingId(train.id)
    setActionError(null)

    try {
      const response = await fetch(
        `${trainEndpoint}/${encodeURIComponent(train.id)}`,
        { method: "DELETE", credentials: "include" }
      )

      if (!response.ok) {
        const body = await readTrainJson(response)
        throw new Error(
          getTrainFailureMessage(
            body,
            `Could not delete train (HTTP ${response.status}).`
          )
        )
      }

      showToast("Train deleted successfully.")
      setDeleteCandidateId(null)
      setExpandedTrainId(null)
      setEditingTrainId(null)
      if (trains.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        setRefreshKey((current) => current + 1)
      }
    } catch (error) {
      console.error("Train deletion request failed", error)
      setActionError({
        trainId: train.id,
        message:
          error instanceof Error
            ? error.message
            : "Could not delete the train. Check your connection and try again.",
      })
    } finally {
      setDeletingId(null)
    }
  }

  const actionsLocked = deletingId !== null || editingTrainId !== null

  return (
    <div className="mx-auto w-full max-w-[1080px]">
      <header className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold text-[var(--rb-forest)]">
            Train management
          </p>
          <h1 className="text-3xl font-[var(--font-plus-jakarta)] font-bold tracking-[-0.045em] text-[var(--rb-ink)] sm:text-4xl">
            Train services
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--rb-muted)]">
            Review schedules, routes, and fares for your train services.
          </p>
        </div>
        <Link
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-sm bg-[var(--rb-forest)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--rb-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rb-forest)] sm:w-auto"
          href="/dashboard/trains/new"
        >
          <Plus aria-hidden="true" size={16} />
          New train
        </Link>
      </header>

      <section aria-labelledby="train-list-title">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[var(--rb-line)] pb-4">
          <div>
            <h2
              className="m-0 text-base font-semibold text-[var(--rb-ink)]"
              id="train-list-title"
            >
              All trains
            </h2>
            <p className="mt-1 mb-0 text-xs text-[var(--rb-muted)]">
              {pagination.totalItems} service
              {pagination.totalItems === 1 ? "" : "s"}
            </p>
          </div>
          {pagination.totalPages > 1 ? (
            <div className="flex items-center gap-2">
              <Button
                aria-label="Previous page"
                className="rounded-sm"
                disabled={page <= 1 || loading || actionsLocked}
                onClick={() => setPage((current) => current - 1)}
                size="icon-sm"
                type="button"
                variant="outline"
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
              <span className="text-xs text-[var(--rb-muted)]">
                Page {page} of {pagination.totalPages}
              </span>
              <Button
                aria-label="Next page"
                className="rounded-sm"
                disabled={!pagination.hasNext || loading || actionsLocked}
                onClick={() => setPage((current) => current + 1)}
                size="icon-sm"
                type="button"
                variant="outline"
              >
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </div>

        {listError ? (
          <p
            className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            role="alert"
          >
            {listError}
          </p>
        ) : null}

        {loading ? (
          <p className="py-6 text-sm text-[var(--rb-muted)]" role="status">
            Loading train services...
          </p>
        ) : listError ? null : trains.length === 0 ? (
          <div className="rounded-sm border border-dashed border-[var(--rb-line)] bg-white px-5 py-10 text-center">
            <span className="mx-auto mb-4 grid size-11 place-items-center rounded-sm bg-[var(--rb-mint)] text-[var(--rb-forest)]">
              <TrainFront aria-hidden="true" size={20} />
            </span>
            <p className="m-0 text-sm font-medium text-[var(--rb-ink)]">
              No train services yet
            </p>
            <p className="mt-2 mb-0 text-xs text-[var(--rb-muted)]">
              Add a train to start managing your schedules.
            </p>
          </div>
        ) : (
          <ul className="m-0 grid list-none gap-3 p-0">
            {trains.map((train) => (
              <li
                className="grid gap-x-6 gap-y-5 rounded-sm border border-[var(--rb-line)] bg-white p-4 sm:grid-cols-2 sm:items-center sm:px-5 sm:py-4 lg:grid-cols-[minmax(130px,1.1fr)_minmax(180px,1.8fr)_minmax(105px,1fr)_minmax(90px,0.8fr)_auto]"
                key={train.id}
              >
                <div className="min-w-0">
                  <h3 className="m-0 truncate text-sm font-semibold text-[var(--rb-ink)]">
                    {train.name}
                  </h3>
                  <span className="mt-1 inline-flex rounded-sm bg-[var(--rb-mint)] px-2 py-1 text-[11px] font-medium text-[var(--rb-forest)]">
                    Train {train.number}
                  </span>
                </div>

                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-2">
                  <div className="min-w-0">
                    <span className="block text-[10px] text-[var(--rb-muted)]">
                      From
                    </span>
                    <p className="m-0 truncate text-sm font-medium text-[var(--rb-ink)]">
                      {train.origin}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="flex items-center text-[var(--rb-forest)]"
                  >
                    <span className="h-px flex-1 bg-[var(--rb-line)]" />
                    <ArrowRight className="mx-1 shrink-0" size={14} />
                    <span className="h-px flex-1 bg-[var(--rb-line)]" />
                  </span>
                  <div className="min-w-0 text-right">
                    <span className="block text-[10px] text-[var(--rb-muted)]">
                      To
                    </span>
                    <p className="m-0 truncate text-sm font-medium text-[var(--rb-ink)]">
                      {train.destination}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] text-[var(--rb-muted)]">
                    Schedule
                  </span>
                  <p className="m-0 text-sm font-medium text-[var(--rb-ink)]">
                    {train.departureTime} – {train.arrivalTime}
                  </p>
                  <span className="text-[10px] text-[var(--rb-muted)]">
                    Bangladesh time
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 lg:block lg:text-right">
                  <div>
                    <span className="block text-[10px] text-[var(--rb-muted)]">
                      Fare
                    </span>
                    <p className="m-0 text-sm font-semibold text-[var(--rb-forest)]">
                      {trainFare(train.fare)}
                    </p>
                  </div>
                  <p className="m-0 text-xs text-[var(--rb-muted)]">
                    Capacity {train.capacity}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-1">
                  <Button
                    aria-controls={
                      expandedTrainId === train.id
                        ? `train-details-${encodeURIComponent(train.id)}`
                        : undefined
                    }
                    aria-expanded={expandedTrainId === train.id}
                    className="h-8 rounded-sm"
                    disabled={actionsLocked}
                    onClick={() => {
                      setExpandedTrainId((current) =>
                        current === train.id ? null : train.id
                      )
                      setEditingTrainId(null)
                      setDeleteCandidateId(null)
                      setActionError(null)
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {expandedTrainId === train.id ? (
                      <EyeOff aria-hidden="true" />
                    ) : (
                      <Eye aria-hidden="true" />
                    )}
                    {expandedTrainId === train.id ? "Hide" : "View"}
                  </Button>
                  <Button
                    className="h-8 rounded-sm"
                    disabled={actionsLocked}
                    onClick={() => {
                      setEditingTrainId(train.id)
                      setExpandedTrainId(null)
                      setDeleteCandidateId(null)
                      setActionError(null)
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <Pencil aria-hidden="true" />
                    Update
                  </Button>
                  <Button
                    className="h-8 rounded-sm"
                    disabled={actionsLocked}
                    onClick={() => {
                      setDeleteCandidateId(train.id)
                      setExpandedTrainId(null)
                      setEditingTrainId(null)
                      setActionError(null)
                    }}
                    size="sm"
                    type="button"
                    variant="destructive"
                  >
                    <Trash2 aria-hidden="true" />
                    Delete
                  </Button>
                </div>

                {expandedTrainId === train.id ? (
                  <div
                    className="grid gap-4 border-t border-[var(--rb-line)] pt-4 sm:col-span-2 sm:grid-cols-3 lg:col-span-5"
                    id={`train-details-${encodeURIComponent(train.id)}`}
                  >
                    <div>
                      <span className="block text-[10px] text-[var(--rb-muted)]">
                        Remaining seats (advisory)
                      </span>
                      <p className="m-0 text-sm font-medium text-[var(--rb-ink)]">
                        {train.remainingSeats} of {train.capacity}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--rb-muted)]">
                        Time zone
                      </span>
                      <p className="m-0 text-sm font-medium text-[var(--rb-ink)]">
                        {train.timezone}
                      </p>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--rb-muted)]">
                        Train number
                      </span>
                      <p className="m-0 text-sm font-medium text-[var(--rb-ink)]">
                        {train.number}
                      </p>
                    </div>
                  </div>
                ) : null}

                {editingTrainId === train.id ? (
                  <div className="border-t border-[var(--rb-line)] pt-4 sm:col-span-2 lg:col-span-5">
                    <TrainForm
                      key={train.id}
                      onCancel={() => setEditingTrainId(null)}
                      onSaved={() => {
                        setEditingTrainId(null)
                        setRefreshKey((current) => current + 1)
                      }}
                      train={train}
                    />
                  </div>
                ) : null}

                {deleteCandidateId === train.id ? (
                  <div
                    aria-label={`Confirm deleting ${train.name}`}
                    className="flex flex-col gap-3 border-t border-[var(--rb-line)] pt-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between lg:col-span-5"
                    role="group"
                  >
                    <p className="m-0 text-sm text-[var(--rb-ink)]">
                      Delete {train.name}? A train with booking history cannot
                      be deleted.
                    </p>
                    <div className="flex gap-2">
                      <Button
                        className="h-8 rounded-sm"
                        disabled={deletingId === train.id}
                        onClick={() => setDeleteCandidateId(null)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Cancel
                      </Button>
                      <Button
                        className="h-8 rounded-sm"
                        disabled={deletingId === train.id}
                        onClick={() => void deleteTrain(train)}
                        size="sm"
                        type="button"
                        variant="destructive"
                      >
                        {deletingId === train.id
                          ? "Deleting..."
                          : "Delete train"}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {actionError?.trainId === train.id ? (
                  <p
                    className="m-0 text-sm text-red-700 sm:col-span-2 lg:col-span-5"
                    role="alert"
                  >
                    {actionError.message}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {listError ? (
          <Button
            className="mt-3 rounded-sm"
            onClick={() => setRefreshKey((current) => current + 1)}
            type="button"
            variant="outline"
          >
            <RefreshCw aria-hidden="true" /> Try again
          </Button>
        ) : null}
      </section>
    </div>
  )
}
