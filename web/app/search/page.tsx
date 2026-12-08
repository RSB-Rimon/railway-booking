import Navbar from "@/components/navbar"
import TrainSearchForm from "@/components/train-search-form"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { trainFare } from "@/lib/train-management"
import { searchTrainCatalog } from "@/lib/train-catalog"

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
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? ""
    : value
}

function validPassengers(value: string) {
  return ["1", "2", "3", "4", "5"].includes(value) ? value : "1"
}

export default async function DetailedTrainSearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const query = await searchParams
  const from = firstValue(query.from).trim()
  const to = firstValue(query.to).trim()
  const passengers = firstValue(query.passengers)
  const selectedTrainId = firstValue(query.trainId)
  const catalog = await searchTrainCatalog(from, to)
  const selectedTrain =
    catalog.kind === "loaded"
      ? catalog.trains.find((train) => train.id === selectedTrainId)
      : undefined

  return (
    <div className="rb-page">
      <Navbar isSearchPage />
      <main className="rb-search-page">
        <TrainSearchForm
          id="detailed-search-form"
          searchHref="/search"
          initialValues={{
            from,
            to,
            journeyDate: validDate(firstValue(query.journeyDate)),
            passengers: validPassengers(passengers),
          }}
        />
        <section
          className="rb-search-catalog"
          aria-labelledby="train-catalog-heading"
          aria-live="polite"
        >
          <h1 id="train-catalog-heading">Matching trains</h1>
          {catalog.kind === "loaded" ? (
            <>
              <p className="rb-search-catalog-count">
                <strong>{catalog.trains.length}</strong>{" "}
                {catalog.trains.length === 1 ? "train" : "trains"} total
              </p>
              <p className="rb-search-catalog-note">
                {from && to
                  ? "Matching both origin and destination."
                  : from
                    ? "Matching this origin across all destinations."
                    : to
                      ? "Matching this destination across all origins."
                      : "Showing all trains."}{" "}
                Journey date and passenger count are not used to filter trains
                yet.
              </p>
              {selectedTrain ? (
                <p className="rb-search-selected-notice" role="status">
                  Selected: {selectedTrain.name} (Train {selectedTrain.number}).
                  Continue with this train to review it for booking.
                </p>
              ) : null}
              <div className="rb-search-trains">
                {catalog.trains.map((train) => (
                  <article
                    className={`rb-search-train${train.id === selectedTrainId ? " is-selected" : ""}`}
                    key={train.id}
                  >
                    <header className="rb-search-train-heading">
                      <div>
                        <h2>{train.name}</h2>
                        <p>Train {train.number}</p>
                      </div>
                      <p className="rb-search-train-fare">
                        {trainFare(train.fare)}
                      </p>
                    </header>
                    <div className="rb-search-train-route">
                      <div>
                        <span>From</span>
                        <strong>{train.origin}</strong>
                        <time dateTime={train.departureTime}>
                          {train.departureTime}
                        </time>
                      </div>
                      <div>
                        <span>To</span>
                        <strong>{train.destination}</strong>
                        <time dateTime={train.arrivalTime}>
                          {train.arrivalTime}
                        </time>
                      </div>
                    </div>
                    <footer className="rb-search-train-footer">
                      <p className="rb-search-train-availability">
                        {train.remainingSeats} seats remaining · Availability
                        is advisory
                      </p>
                      <Link
                        aria-current={
                          train.id === selectedTrainId ? "true" : undefined
                        }
                        className="rb-search-select-train"
                        href={buildBookingHref({
                          from,
                          to,
                          journeyDate: validDate(firstValue(query.journeyDate)),
                          passengers: validPassengers(passengers),
                          trainId: train.id,
                        })}
                      >
                        <span>Continue to booking</span>
                        <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
                      </Link>
                    </footer>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <p className="rb-search-catalog-error" role="alert">
              Train data could not be loaded. Refresh the page to try again.
            </p>
          )}
        </section>
      </main>
    </div>
  )
}

function buildBookingHref({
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
  return `/booking?${params.toString()}`
}
