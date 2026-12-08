import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import Navbar from "@/components/navbar"
import { apiBaseUrl } from "@/lib/api-config"
import { buildAuthPageHref } from "@/lib/auth-redirect"
import { getCurrentUser } from "@/lib/server-session"
import { searchTrainCatalog } from "@/lib/train-catalog"
import { trainFare } from "@/lib/train-management"

type SearchParams = {
  bookingId?: string | string[]
  from?: string | string[]
  to?: string | string[]
  journeyDate?: string | string[]
  passengers?: string | string[]
}

interface BookingDetail {
  id: string
  userId: string
  trainId: string
  status: "UNPAID" | "CONFIRMED" | "PAID_UNCONFIRMED"
  quantity: number
  tickets: { passengerName: string }[]
  createdAt: string
}

type BookingLoadResult =
  | { kind: "loaded"; booking: BookingDetail }
  | { kind: "unauthenticated" | "not-found" | "error" }

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isBookingDetail(value: unknown): value is BookingDetail {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.userId === "string" &&
    typeof value.trainId === "string" &&
    (value.status === "UNPAID" ||
      value.status === "CONFIRMED" ||
      value.status === "PAID_UNCONFIRMED") &&
    Number.isSafeInteger(value.quantity) &&
    Array.isArray(value.tickets) &&
    value.tickets.length === value.quantity &&
    value.tickets.every(
      (ticket) =>
        isRecord(ticket) &&
        typeof ticket.passengerName === "string" &&
        ticket.passengerName.trim().length > 0
    ) &&
    typeof value.createdAt === "string"
  )
}

async function loadBooking(bookingId: string): Promise<BookingLoadResult> {
  const cookieHeader = (await cookies()).toString()

  try {
    const response = await fetch(
      `${apiBaseUrl}/api/v1/bookings/${encodeURIComponent(bookingId)}`,
      {
        headers: { cookie: cookieHeader },
        cache: "no-store",
      }
    )

    if (response.status === 401) {
      return { kind: "unauthenticated" }
    }
    if (response.status === 404) {
      return { kind: "not-found" }
    }
    if (!response.ok) {
      console.error("Booking detail request failed", {
        status: response.status,
      })
      return { kind: "error" }
    }

    const payload: unknown = await response.json()
    if (!isBookingDetail(payload)) {
      console.error("Booking detail response had an invalid shape")
      return { kind: "error" }
    }

    return { kind: "loaded", booking: payload }
  } catch (error) {
    console.error("Booking detail request failed", error)
    return { kind: "error" }
  }
}

function buildSearchHref(
  from: string,
  to: string,
  journeyDate: string,
  passengers: string
) {
  const params = new URLSearchParams({ from, to, journeyDate, passengers })
  return `/search?${params.toString()}`
}

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const query = await searchParams
  const bookingId = firstValue(query.bookingId)
  const from = firstValue(query.from).trim()
  const to = firstValue(query.to).trim()
  const journeyDate = firstValue(query.journeyDate)
  const passengers = firstValue(query.passengers) || "1"
  const paymentPath = `/payment?${new URLSearchParams({
    bookingId,
    from,
    to,
    journeyDate,
    passengers,
  }).toString()}`
  const searchHref = buildSearchHref(from, to, journeyDate, passengers)

  const user = await getCurrentUser()
  if (!user) {
    redirect(buildAuthPageHref("/login", paymentPath))
  }
  if (user.role !== "PASSENGER") {
    redirect("/dashboard")
  }

  if (!/^[a-fA-F0-9]{24}$/.test(bookingId)) {
    return (
      <PaymentPageShell searchHref={searchHref}>
        <p className="rb-booking-page-error" role="alert">
          This booking link is invalid. Return to search and try again.
        </p>
      </PaymentPageShell>
    )
  }

  const bookingResult = await loadBooking(bookingId)
  if (bookingResult.kind === "unauthenticated") {
    redirect(buildAuthPageHref("/login", paymentPath))
  }

  if (bookingResult.kind !== "loaded") {
    return (
      <PaymentPageShell searchHref={searchHref}>
        <p className="rb-booking-page-error" role="alert">
          {bookingResult.kind === "not-found"
            ? "This booking could not be found."
            : "Booking details could not be loaded. Please try again."}
        </p>
      </PaymentPageShell>
    )
  }

  const booking = bookingResult.booking
  if (booking.userId !== user.id) {
    return (
      <PaymentPageShell searchHref={searchHref}>
        <p className="rb-booking-page-error" role="alert">
          This booking could not be found.
        </p>
      </PaymentPageShell>
    )
  }

  const catalog = await searchTrainCatalog("", "")
  const train =
    catalog.kind === "loaded"
      ? catalog.trains.find((candidate) => candidate.id === booking.trainId)
      : undefined

  return (
    <PaymentPageShell searchHref={searchHref}>
      <header className="rb-booking-heading">
        <div>
          <h1>Review your booking</h1>
          <p className="rb-booking-page-intro">
            Check the saved passenger and train details before payment.
          </p>
        </div>
        <span className="rb-booking-selection-status">
          {booking.status === "UNPAID" ? "Unpaid" : booking.status}
        </span>
      </header>

      {catalog.kind === "error" || !train ? (
        <p className="rb-booking-page-error" role="alert">
          Train details could not be loaded. Your booking is still saved below.
        </p>
      ) : null}

      <div className="rb-booking-layout rb-payment-layout">
        <div className="rb-booking-main">
          <section
            className="rb-booking-review"
            aria-labelledby="payment-train"
          >
            <div className="rb-booking-review-header">
              <div className="rb-booking-train-identity">
                <span className="rb-booking-train-mark" aria-hidden="true">
                  <ArrowRight size={19} />
                </span>
                <div>
                  <p className="rb-booking-review-label">Booking ID</p>
                  <h2 id="payment-train">
                    {train ? train.name : "Selected train"}
                  </h2>
                  <p className="rb-payment-booking-id">{booking.id}</p>
                </div>
              </div>
            </div>

            {train ? (
              <div className="rb-booking-review-route">
                <div className="rb-booking-route-stop">
                  <span className="rb-booking-route-label">Departure</span>
                  <time dateTime={train.departureTime}>
                    {train.departureTime}
                  </time>
                  <strong>{train.origin}</strong>
                </div>
                <span className="rb-booking-route-connector" aria-hidden="true">
                  <span />
                  <ArrowRight size={17} />
                </span>
                <div className="rb-booking-route-stop rb-booking-route-stop-end">
                  <span className="rb-booking-route-label">Arrival</span>
                  <time dateTime={train.arrivalTime}>{train.arrivalTime}</time>
                  <strong>{train.destination}</strong>
                </div>
              </div>
            ) : null}

            <div className="rb-booking-availability rb-payment-ticket-count">
              <strong>{booking.quantity}</strong>
              <span>
                {booking.quantity === 1 ? "passenger" : "passengers"}
                <small>
                  No seat is reserved until payment succeeds and availability is
                  checked.
                </small>
              </span>
            </div>
          </section>

          <section
            className="rb-payment-passengers"
            aria-labelledby="rb-payment-passengers-title"
          >
            <h2 id="rb-payment-passengers-title">Passenger names</h2>
            <ol>
              {booking.tickets.map((ticket, index) => (
                <li key={`${booking.id}-${index}`}>
                  <span>Passenger {index + 1}</span>
                  <strong>{ticket.passengerName}</strong>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside
          className="rb-booking-summary"
          aria-labelledby="rb-payment-summary-title"
        >
          <h2 id="rb-payment-summary-title">Booking summary</h2>
          <div className="rb-booking-summary-row">
            <span>Booking status</span>
            <strong>{booking.status}</strong>
          </div>
          <div className="rb-booking-summary-row">
            <span>Passengers</span>
            <strong>{booking.quantity}</strong>
          </div>
          {train ? (
            <div className="rb-booking-summary-row">
              <span>Current fare per passenger</span>
              <strong>{trainFare(train.fare)}</strong>
            </div>
          ) : null}
          {booking.status === "UNPAID" ? (
            <>
              <p className="rb-payment-unavailable" id="rb-payment-unavailable">
                Online checkout is not available yet. This booking remains
                unpaid.
              </p>
              <button
                className="rb-booking-save-button rb-payment-pay-button"
                type="button"
                disabled
                aria-describedby="rb-payment-unavailable"
              >
                Pay now
              </button>
            </>
          ) : (
            <p className="rb-payment-unavailable" role="status">
              {booking.status === "CONFIRMED"
                ? "This booking is confirmed. No payment is due."
                : "Ticket is not available anymore. Your money will be refunded in 48 hours."}
            </p>
          )}
        </aside>
      </div>
    </PaymentPageShell>
  )
}

function PaymentPageShell({
  children,
  searchHref,
}: {
  children: React.ReactNode
  searchHref: string
}) {
  return (
    <div className="rb-page">
      <Navbar isBookingPage />
      <main className="rb-booking-page">
        <div className="rb-booking-page-inner">
          <Link className="rb-booking-back" href={searchHref}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to search
          </Link>
          {children}
        </div>
      </main>
    </div>
  )
}
