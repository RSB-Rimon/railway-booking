import Navbar from "@/components/navbar"
import TrainSearchForm from "@/components/train-search-form"

export default function DetailedTrainSearchPage() {
  return (
    <div className="rb-page">
      <Navbar isSearchPage />
      <main className="rb-search-page">
        <TrainSearchForm id="detailed-search-form" />
      </main>
    </div>
  )
}
