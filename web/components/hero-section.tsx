"use client"

import Image from "next/image"
import { useState, type FormEvent } from "react"
import {
  ArrowLeftRight,
  CalendarDays,
  Search,
  UsersRound,
} from "lucide-react"

import bkashLogo from "@/assets/bKash_logo.png"
import heroImage from "@/assets/Hero.png"
import nagadLogo from "@/assets/Nagad_logo.png"
import rocketLogo from "@/assets/Rocket_logo.png"

export default function HeroSection() {
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [passengers, setPassengers] = useState("1")
  const [searchReady, setSearchReady] = useState(false)

  function swapStations() {
    setFrom(to)
    setTo(from)
    setSearchReady(false)
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSearchReady(true)
  }

  return (
    <section className="rb-hero-section" id="home" aria-labelledby="rb-hero-title">
      <div className="rb-hero-backdrop">
        <div className="rb-hero-background" aria-hidden="true">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="rb-hero-inner">
          <div className="rb-hero-copy">
            <h1 id="rb-hero-title">
              Book your Bangladesh train seat in minutes.
            </h1>
            <p className="rb-hero-description">
              Compare Intercity routes and dates, then pay securely without
              waiting at the counter.
            </p>
            <div
              className="rb-payment-methods"
              role="group"
              aria-label="Payment methods"
            >
              <span>Pay with</span>
              <Image
                src={bkashLogo}
                alt="bKash"
                width={bkashLogo.width}
                height={bkashLogo.height}
              />
              <Image
                src={nagadLogo}
                alt="Nagad"
                width={nagadLogo.width}
                height={nagadLogo.height}
              />
              <Image
                src={rocketLogo}
                alt="Rocket"
                width={rocketLogo.width}
                height={rocketLogo.height}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rb-booking-panel" id="booking-search">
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
                onChange={(event) => {
                  setFrom(event.target.value)
                  setSearchReady(false)
                }}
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
                onChange={(event) => {
                  setTo(event.target.value)
                  setSearchReady(false)
                }}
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
                onChange={() => setSearchReady(false)}
                type="date"
                required
              />
            </span>
          </label>

          <label className="rb-booking-field rb-passenger-field">
            <span className="rb-field-label">Passengers</span>
            <span className="rb-input-with-icon">
              <UsersRound size={18} aria-hidden="true" />
              <select
                name="passengers"
                onChange={(event) => {
                  setPassengers(event.target.value)
                  setSearchReady(false)
                }}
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

          <button className="rb-search-button" type="submit">
            <Search size={18} strokeWidth={2} aria-hidden="true" />
            <span>Search trains</span>
          </button>
        </form>
        <p className="rb-search-feedback" aria-live="polite">
          {searchReady
            ? "Your search details are ready. Live results are not connected in this preview."
            : ""}
        </p>
      </div>
    </section>
  )
}
