"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState, type FormEvent } from "react"

import { apiBaseUrl } from "@/lib/api-config"

interface BookingPassengerFormProps {
  passengerCount: number
  initialPassengerName: string
  trainId: string
  loginHref: string
  paymentHref: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function errorMessageFrom(payload: unknown) {
  if (
    isRecord(payload) &&
    isRecord(payload.error) &&
    typeof payload.error.message === "string"
  ) {
    return payload.error.message
  }

  return "The booking could not be saved. Please try again."
}

export default function BookingPassengerForm({
  passengerCount,
  initialPassengerName,
  trainId,
  loginHref,
  paymentHref,
}: BookingPassengerFormProps) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [requiresSignIn, setRequiresSignIn] = useState(false)
  const idempotencyRef = useRef<{ body: string; key: string } | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setRequiresSignIn(false)
    setSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const passengerNames = Array.from({ length: passengerCount }, (_, index) =>
      String(formData.get(`passengerNames[${index}]`) ?? "").trim()
    )
    const requestBody = JSON.stringify({
      trainId,
      quantity: passengerCount,
      passengerNames,
    })

    try {
      if (
        !idempotencyRef.current ||
        idempotencyRef.current.body !== requestBody
      ) {
        if (typeof crypto.randomUUID !== "function") {
          throw new Error(
            "Secure request IDs are unavailable in this browser. Update your browser and try again."
          )
        }
        idempotencyRef.current = {
          body: requestBody,
          key: crypto.randomUUID(),
        }
      }

      const response = await fetch(`${apiBaseUrl}/api/v1/bookings`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyRef.current.key,
        },
        body: requestBody,
      })

      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        throw new Error("The server returned an unreadable response.")
      }

      if (!response.ok) {
        const message = errorMessageFrom(payload)
        setErrorMessage(message)
        setRequiresSignIn(response.status === 401)
        return
      }

      if (
        !isRecord(payload) ||
        !isRecord(payload.booking) ||
        typeof payload.booking.id !== "string" ||
        !/^[a-fA-F0-9]{24}$/.test(payload.booking.id) ||
        payload.booking.status !== "UNPAID"
      ) {
        throw new Error(
          "The booking response did not include a valid booking ID and status."
        )
      }

      const nextUrl = new URL(paymentHref, window.location.origin)
      nextUrl.searchParams.set("bookingId", payload.booking.id)
      router.replace(`${nextUrl.pathname}${nextUrl.search}`)
    } catch (error) {
      console.error("Booking submission failed", error)
      setErrorMessage(
        error instanceof TypeError
          ? "We couldn't reach the booking service. Retry to safely check this same request."
          : error instanceof Error
            ? error.message
            : "The booking could not be saved. Please try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="rb-booking-passenger-details"
      onSubmit={handleSubmit}
      aria-labelledby="rb-passenger-details-title"
    >
      <h2 id="rb-passenger-details-title">Passenger names</h2>
      <p className="rb-booking-passenger-intro">
        Add one name for each passenger. The first name starts with your account
        name, and you can change it.
      </p>
      <div className="rb-booking-passenger-fields">
        {Array.from({ length: passengerCount }, (_, index) => (
          <label className="rb-booking-passenger-field" key={index}>
            <span>
              Passenger {index + 1}
              {index === 0 ? " (you)" : ""}
            </span>
            <input
              autoComplete={index === 0 ? "name" : "off"}
              defaultValue={index === 0 ? initialPassengerName : ""}
              disabled={submitting}
              name={`passengerNames[${index}]`}
              placeholder="Enter passenger name"
              required
            />
          </label>
        ))}
      </div>

      {errorMessage ? (
        <div className="rb-booking-passenger-error" role="alert">
          <p>{errorMessage}</p>
          {requiresSignIn ? <Link href={loginHref}>Sign in again</Link> : null}
        </div>
      ) : null}

      <p className="rb-booking-passenger-note">
        Saving creates an unpaid booking. It does not take payment or reserve a
        seat.
      </p>
      <button
        className="rb-booking-save-button"
        disabled={submitting}
        type="submit"
      >
        {submitting ? "Saving booking..." : "Save booking"}
      </button>
    </form>
  )
}
