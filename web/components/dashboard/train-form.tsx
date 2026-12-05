"use client"

import { useState, type FormEvent } from "react"
import { Info, Plus, TrainFront } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/toast"
import {
  getTrainFailureMessage,
  isManagedTrain,
  readTrainJson,
  trainEndpoint,
  type ManagedTrain,
} from "@/lib/train-management"

interface TrainFormValues {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: string
}

const emptyForm: TrainFormValues = {
  name: "",
  number: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fare: "",
}

type TrainFormProps =
  | {
      train?: undefined
      onSaved: () => void
      onCancel?: never
    }
  | {
      train: ManagedTrain
      onSaved: () => void
      onCancel: () => void
    }

function TrainField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  min,
  step,
  wide = false,
}: {
  label: string
  name: keyof TrainFormValues
  type?: "text" | "time" | "number"
  value: string
  onChange: (value: string) => void
  placeholder?: string
  min?: string
  step?: string
  wide?: boolean
}) {
  return (
    <label
      className={`grid min-w-0 content-start gap-2 ${wide ? "md:col-span-2" : ""}`}
    >
      <span className="text-xs font-semibold text-[var(--rb-ink)]">
        {label}
      </span>
      <Input
        autoComplete={type === "text" ? "off" : undefined}
        className="h-11 rounded-sm border-[var(--rb-line)] text-[13px] focus-visible:ring-[var(--rb-forest)]"
        min={min}
        name={name}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required
        step={step}
        type={type}
        value={value}
      />
      {type === "time" ? (
        <small className="-mt-1 text-[10px] font-normal text-[var(--rb-muted)]">
          Enter Bangladesh local time.
        </small>
      ) : null}
    </label>
  )
}

export default function TrainForm({
  train,
  onSaved,
  onCancel,
}: TrainFormProps) {
  const showToast = useToast()
  const [form, setForm] = useState<TrainFormValues>(() =>
    train
      ? {
          name: train.name,
          number: train.number,
          origin: train.origin,
          destination: train.destination,
          departureTime: train.departureTime,
          arrivalTime: train.arrivalTime,
          fare: (train.fare.amountMinor / 100).toFixed(2),
        }
      : emptyForm
  )
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")

  function updateField(name: keyof TrainFormValues, value: string) {
    setForm((current) => ({ ...current, [name]: value }))
    setFormError("")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError("")

    const fare = Number(form.fare)
    const amountMinor = Math.round(fare * 100)
    if (
      !Number.isFinite(fare) ||
      fare < 0 ||
      !Number.isSafeInteger(amountMinor)
    ) {
      setFormError("Enter a valid fare in BDT.")
      return
    }

    setSaving(true)
    const payload = {
      name: form.name.trim(),
      number: form.number.trim(),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      departureTime: form.departureTime,
      arrivalTime: form.arrivalTime,
      fare: { amountMinor, currency: "BDT" },
    }

    try {
      const response = await fetch(
        train
          ? `${trainEndpoint}/${encodeURIComponent(train.id)}`
          : trainEndpoint,
        {
          method: train ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      )
      const body = await readTrainJson(response)

      if (!response.ok) {
        throw new Error(
          getTrainFailureMessage(
            body,
            `Could not ${train ? "update" : "create"} train (HTTP ${response.status}).`
          )
        )
      }
      if (!isManagedTrain(body)) {
        throw new Error("The server returned an unexpected train record.")
      }

      showToast(
        train
          ? "Train updated successfully."
          : "Train created successfully."
      )
      onSaved()
    } catch (error) {
      console.error(
        train ? "Train update request failed" : "Train creation request failed",
        error
      )
      setFormError(
        error instanceof Error
          ? error.message
          : `Could not ${train ? "update" : "create"} the train. Check your connection and try again.`
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
      <section
        aria-labelledby="train-form-title"
        className="overflow-hidden rounded-sm border border-[var(--rb-line)] bg-white"
      >
        <div className="flex items-center gap-3 border-b border-[var(--rb-line)] px-5 py-5 sm:px-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-[var(--rb-mint)] text-[var(--rb-forest)]">
            <TrainFront size={19} aria-hidden="true" />
          </span>
          <div>
            <h2
              className="text-sm font-semibold text-[var(--rb-ink)]"
              id="train-form-title"
            >
              {train ? "Update service details" : "Service details"}
            </h2>
            <p className="mt-1 text-xs text-[var(--rb-muted)]">
              All fields are required.
            </p>
          </div>
        </div>

        <form className="grid gap-6 p-5 sm:p-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">
            <TrainField
              label="Train name"
              name="name"
              onChange={(value) => updateField("name", value)}
              placeholder="e.g. Sonar Bangla Express"
              value={form.name}
              wide
            />
            <TrainField
              label="Train number"
              name="number"
              onChange={(value) => updateField("number", value)}
              placeholder="e.g. 787"
              value={form.number}
              wide
            />
            <TrainField
              label="Origin"
              name="origin"
              onChange={(value) => updateField("origin", value)}
              placeholder="Departure station"
              value={form.origin}
            />
            <TrainField
              label="Destination"
              name="destination"
              onChange={(value) => updateField("destination", value)}
              placeholder="Arrival station"
              value={form.destination}
            />
            <TrainField
              label="Departure time"
              name="departureTime"
              onChange={(value) => updateField("departureTime", value)}
              type="time"
              value={form.departureTime}
            />
            <TrainField
              label="Arrival time"
              name="arrivalTime"
              onChange={(value) => updateField("arrivalTime", value)}
              type="time"
              value={form.arrivalTime}
            />
            <TrainField
              label="Fare (BDT)"
              min="0"
              name="fare"
              onChange={(value) => updateField("fare", value)}
              placeholder="0.00"
              step="0.01"
              type="number"
              value={form.fare}
              wide
            />
          </div>

          {formError ? (
            <p className="m-0 text-sm text-red-700" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-col gap-4 border-t border-[var(--rb-line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 flex items-start gap-2 text-xs leading-5 text-[var(--rb-muted)]">
              <Info
                className="mt-0.5 shrink-0 text-[var(--rb-forest)]"
                size={15}
                aria-hidden="true"
              />
              Capacity is fixed at 100 seats and cannot be changed.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              {train ? (
                <Button
                  className="h-10 rounded-sm"
                  disabled={saving}
                  onClick={onCancel}
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              ) : null}
              <Button
                className="h-10 rounded-sm bg-[var(--rb-forest)] px-4 text-white hover:bg-[var(--rb-deep)]"
                disabled={saving}
                type="submit"
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    <Plus aria-hidden="true" />
                    {train ? "Save changes" : "Save train"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </section>

      <aside className="grid gap-2 rounded-sm border border-[var(--rb-line)] bg-white p-5">
        <span className="text-xs text-[var(--rb-muted)]">Train capacity</span>
        <strong className="text-2xl font-[var(--font-plus-jakarta)] tracking-tight text-[var(--rb-forest)]">
          100 seats
        </strong>
        <p className="m-0 text-xs leading-5 text-[var(--rb-muted)]">
          Capacity is fixed for every train.
        </p>
      </aside>
    </div>
  )
}
