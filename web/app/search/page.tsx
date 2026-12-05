import Navbar from "@/components/navbar"
import TrainSearchForm from "@/components/train-search-form"
import { getTrainCatalogCount } from "@/lib/train-catalog"

type SearchParams = {
  from?: string | string[]
  to?: string | string[]
  journeyDate?: string | string[]
  passengers?: string | string[]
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
  const passengers = firstValue(query.passengers)
  const catalog = await getTrainCatalogCount()

  return (
    <div className="rb-page">
      <Navbar isSearchPage />
      <main className="rb-search-page">
        <TrainSearchForm
          id="detailed-search-form"
          searchHref="/search"
          initialValues={{
            from: firstValue(query.from),
            to: firstValue(query.to),
            journeyDate: validDate(firstValue(query.journeyDate)),
            passengers: validPassengers(passengers),
          }}
        />
        <section
          className="rb-search-catalog"
          aria-labelledby="train-catalog-heading"
          aria-live="polite"
        >
          <h1 id="train-catalog-heading">Trains in the catalog</h1>
          {catalog.kind === "loaded" ? (
            <>
              <p className="rb-search-catalog-count">
                <strong>{catalog.count}</strong>{" "}
                {catalog.count === 1 ? "train" : "trains"} total
              </p>
              <p className="rb-search-catalog-note">
                This count includes all trains; route and date filters are not
                applied yet.
              </p>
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
