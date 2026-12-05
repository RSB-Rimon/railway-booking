"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeftRight,
  CalendarDays,
  Search,
  UsersRound,
} from "lucide-react"

interface TrainSearchValues {
  from: string
  to: string
  journeyDate: string
  passengers: string
}

export default function TrainSearchForm({
  id,
  searchHref,
  initialValues,
}: {
  id: string
  searchHref?: string
  initialValues?: Partial<TrainSearchValues>
}) {
  const router = useRouter()
  const [from, setFrom] = useState(initialValues?.from ?? "")
  const [to, setTo] = useState(initialValues?.to ?? "")
  const [journeyDate, setJourneyDate] = useState(
    initialValues?.journeyDate ?? ""
  )
  const [passengers, setPassengers] = useState(
    initialValues?.passengers ?? "1"
  )

  function swapStations() {
    setFrom(to)
    setTo(from)
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!searchHref) {
      return
    }

    const searchParams = new URLSearchParams({
      from,
      to,
      journeyDate,
      passengers,
    })
    router.push(`${searchHref}?${searchParams.toString()}`)
  }

  return (
    <section className="rb-booking-panel" id={id} aria-label="Train search">
      <div className="rb-booking-top">
        <div className="rb-booking-tabs" role="group" aria-label="Booking options">
          <span className="rb-booking-tab-active">Book a seat</span>
          <button
            className="rb-booking-tab-unavailable"
            type="button"
            disabled
            aria-label="Find my booking is not available in this preview"
          >
            Find my booking
          </button>
        </div>
        <p className="rb-booking-note">
          One-way <span aria-hidden="true">·</span> Up to 5 passengers per
          booking
        </p>
      </div>

      <form className="rb-booking-form" onSubmit={submitSearch}>
        <div className="rb-route-fields">
          <label className="rb-booking-field rb-station-field">
            <span className="rb-field-label">From</span>
            <input
              autoComplete="address-level2"
              name="from"
              onChange={(event) => setFrom(event.target.value)}
              placeholder="Departure station"
              required
              value={from}
            />
          </label>

          <button
            className="rb-swap-button"
            type="button"
            aria-label="Swap departure and destination stations"
            onClick={swapStations}
          >
            <ArrowLeftRight size={17} strokeWidth={1.8} />
          </button>

          <label className="rb-booking-field rb-station-field">
            <span className="rb-field-label">To</span>
            <input
              autoComplete="address-level2"
              name="to"
              onChange={(event) => setTo(event.target.value)}
              placeholder="Destination station"
              required
              value={to}
            />
          </label>
        </div>

        <label className="rb-booking-field rb-date-field">
          <span className="rb-field-label">Journey date</span>
          <span className="rb-input-with-icon">
            <CalendarDays size={18} aria-hidden="true" />
            <input
              name="journeyDate"
              onChange={(event) => setJourneyDate(event.target.value)}
              required
              type="date"
              value={journeyDate}
            />
          </span>
        </label>

        <label className="rb-booking-field rb-passenger-field">
          <span className="rb-field-label">Passengers</span>
          <span className="rb-input-with-icon">
            <UsersRound size={18} aria-hidden="true" />
            <select
              name="passengers"
              onChange={(event) => setPassengers(event.target.value)}
              value={passengers}
            >
              <option value="1">1 passenger</option>
              <option value="2">2 passengers</option>
              <option value="3">3 passengers</option>
              <option value="4">4 passengers</option>
              <option value="5">5 passengers</option>
            </select>
          </span>
        </label>

        <button
          aria-label={
            searchHref
              ? undefined
              : "Train search is not available in this preview"
          }
          className="rb-search-button"
          disabled={!searchHref}
          type="submit"
        >
          <Search size={18} strokeWidth={2} aria-hidden="true" />
          <span>Search trains</span>
        </button>
      </form>
    </section>
  )
}
