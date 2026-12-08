import Link from "next/link"
import { ArrowLeft, ArrowRight, CalendarDays, UsersRound } from "lucide-react"
import { redirect } from "next/navigation"

import Navbar from "@/components/navbar"
import { getCurrentUser } from "@/lib/server-session"
import { buildAuthPageHref } from "@/lib/auth-redirect"
import { searchTrainCatalog } from "@/lib/train-catalog"
import { trainFare } from "@/lib/train-management"

type SearchParams = {
  from?: string | string[]
  to?: string | string[]
  journeyDate?: string | string[]
  passengers?: string | string[]
  trainId?: string | string[]
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return ""
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
    ? ""
    : value
}

function validPassengers(value: string) {
  return ["1", "2", "3", "4", "5"].includes(value) ? value : "1"
}

function buildSearchHref({
  from,
  to,
  journeyDate,
  passengers,
  trainId,
}: {
  from: string
  to: string
  journeyDate: string
  passengers: string
  trainId: string
}) {
  const params = new URLSearchParams({
    from,
    to,
    journeyDate,
    passengers,
    trainId,
  })
  return `/search?${params.toString()}`
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const query = await searchParams
  const from = firstValue(query.from).trim()
  const to = firstValue(query.to).trim()
  const journeyDate = validDate(firstValue(query.journeyDate))
  const passengers = validPassengers(firstValue(query.passengers))
  const trainId = firstValue(query.trainId)
  const searchHref = buildSearchHref({
    from,
    to,
    journeyDate,
    passengers,
    trainId,
  })
  const bookingHref = `/booking?${new URLSearchParams({
    from,
    to,
    journeyDate,
    passengers,
    trainId,
  }).toString()}`
  const user = await getCurrentUser()
  if (!user) {
    redirect(buildAuthPageHref("/login", bookingHref))
  }
  if (user.role !== "PASSENGER") {
    redirect("/dashboard")
  }

  const catalog = await searchTrainCatalog(from, to)
  const train =
    catalog.kind === "loaded"
      ? catalog.trains.find((candidate) => candidate.id === trainId)
      : undefined

  return (
    <div className="rb-page">
      <Navbar isBookingPage />
      <main className="rb-booking-page">
        <div className="rb-booking-page-inner">
          <Link className="rb-booking-back" href={searchHref}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to search results
          </Link>

          {catalog.kind === "error" ? (
            <p className="rb-booking-page-error" role="alert">
              Train details could not be loaded. Return to search and try again.
            </p>
          ) : train ? (
            <>
              <header className="rb-booking-heading">
                <div>
                  <h1>Review your trip</h1>
                  <p className="rb-booking-page-intro">
                    Check the train and journey details you selected.
                  </p>
                </div>
                <span className="rb-booking-selection-status">
                  Train selected
                </span>
              </header>

              <div className="rb-booking-layout">
                <div className="rb-booking-main">
                  <section
                    className="rb-booking-review"
                    aria-labelledby="selected-train-name"
                  >
                    <div className="rb-booking-review-header">
                      <div className="rb-booking-train-identity">
                        <span
                          className="rb-booking-train-mark"
                          aria-hidden="true"
                        >
                          <ArrowRight size={19} />
                        </span>
                        <div>
                          <p className="rb-booking-review-label">
                            Your selected train
                          </p>
                          <h2 id="selected-train-name">{train.name}</h2>
                          <p className="rb-booking-review-number">
                            Train {train.number}
                          </p>
                        </div>
                      </div>
                      <div className="rb-booking-review-fare">
                        <span>Fare</span>
                        <strong>{trainFare(train.fare)}</strong>
                      </div>
                    </div>

                    <div className="rb-booking-review-route">
                      <div className="rb-booking-route-stop">
                        <span className="rb-booking-route-label">
                          Departure
                        </span>
                        <time dateTime={train.departureTime}>
                          {train.departureTime}
                        </time>
                        <strong>{train.origin}</strong>
                      </div>
                      <span
                        className="rb-booking-route-connector"
                        aria-hidden="true"
                      >
                        <span />
                        <ArrowRight size={17} />
                      </span>
                      <div className="rb-booking-route-stop rb-booking-route-stop-end">
                        <span className="rb-booking-route-label">Arrival</span>
                        <time dateTime={train.arrivalTime}>
                          {train.arrivalTime}
                        </time>
                        <strong>{train.destination}</strong>
                      </div>
                    </div>

                    <div className="rb-booking-availability">
                      <strong>{train.remainingSeats}</strong>
                      <span>
                        seats currently remaining
                        <small>
                          Availability is advisory; no seat is reserved.
                        </small>
                      </span>
                    </div>
                  </section>

                  <section
                    className="rb-booking-passenger-details"
                    aria-labelledby="rb-passenger-details-title"
                  >
                    <h2 id="rb-passenger-details-title">Passenger names</h2>
                    <p className="rb-booking-passenger-intro">
                      Add one name for each passenger. The first name starts
                      with your account name, and you can change it.
                    </p>
                    <div className="rb-booking-passenger-fields">
                      {Array.from(
                        { length: Number(passengers) },
                        (_, index) => (
                          <label
                            className="rb-booking-passenger-field"
                            key={index}
                          >
                            <span>
                              Passenger {index + 1}
                              {index === 0 ? " (you)" : ""}
                            </span>
                            <input
                              autoComplete={index === 0 ? "name" : "off"}
                              defaultValue={index === 0 ? user.name : ""}
                              name={`passengerNames[${index}]`}
                              placeholder="Enter passenger name"
                              required
                            />
                          </label>
                        )
                      )}
                    </div>
                    <p className="rb-booking-passenger-note" role="status">
                      Booking and payment are not available yet. Names entered
                      here will not be saved.
                    </p>
                  </section>
                </div>

                <aside
                  className="rb-booking-summary"
                  aria-labelledby="rb-booking-summary-title"
                >
                  <h2 id="rb-booking-summary-title">Trip summary</h2>
                  <div className="rb-booking-summary-row">
                    <span>
                      <CalendarDays size={16} aria-hidden="true" />
                      Journey date
                    </span>
                    <strong>{journeyDate || "Not selected"}</strong>
                  </div>
                  <div className="rb-booking-summary-row">
                    <span>
                      <UsersRound size={16} aria-hidden="true" />
                      Passengers
                    </span>
                    <strong>{passengers}</strong>
                  </div>
                  <div className="rb-booking-summary-fare">
                    <span>Train fare</span>
                    <strong>{trainFare(train.fare)}</strong>
                  </div>
                  <Link className="rb-booking-change-train" href={searchHref}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    Change train
                  </Link>
                </aside>
              </div>
            </>
          ) : (
            <p className="rb-booking-page-error" role="alert">
              This train is not available in the current search results. Return
              to search and choose another train.
            </p>
          )}
        </div>
      </main>
    </div>
  )
}
