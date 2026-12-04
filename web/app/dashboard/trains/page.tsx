"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight, Info, TrainFront } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface TrainDraft {
  name: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: string
}

function readFormValue(formData: FormData, name: string) {
  const value = formData.get(name)
  return typeof value === "string" ? value : ""
}

export default function TrainManagementPage() {
  const [draft, setDraft] = useState<TrainDraft | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    setDraft({
      name: readFormValue(formData, "name").trim(),
      origin: readFormValue(formData, "origin").trim(),
      destination: readFormValue(formData, "destination").trim(),
      departureTime: readFormValue(formData, "departureTime"),
      arrivalTime: readFormValue(formData, "arrivalTime"),
      fare: readFormValue(formData, "fare"),
    })
  }

  return (
    <div className="rb-dashboard-content">
      <header className="rb-dashboard-heading">
        <p>Train management</p>
        <h1>Add a train service</h1>
        <span>
          Enter the train, route, schedule, and fare details provided by the
          operator.
        </span>
      </header>

      <div className="rb-train-management-layout">
        <section
          className="rb-train-form-panel"
          aria-labelledby="rb-train-form-title"
        >
          <div className="rb-train-form-heading">
            <span className="rb-train-form-icon" aria-hidden="true">
              <TrainFront size={19} />
            </span>
            <div>
              <h2 id="rb-train-form-title">Service details</h2>
              <p>All fields are required.</p>
            </div>
          </div>

          <form
            className="rb-train-form"
            onChange={() => setDraft(null)}
            onSubmit={handleSubmit}
          >
            <div className="rb-train-form-fields">
              <label className="rb-train-field rb-train-field-wide">
                <span>Train name / number</span>
                <Input
                  autoComplete="off"
                  name="name"
                  placeholder="e.g. Sonar Bangla Express 787"
                  required
                />
              </label>

              <label className="rb-train-field">
                <span>Origin</span>
                <Input
                  autoComplete="off"
                  name="origin"
                  placeholder="Departure station"
                  required
                />
              </label>

              <label className="rb-train-field">
                <span>Destination</span>
                <Input
                  autoComplete="off"
                  name="destination"
                  placeholder="Arrival station"
                  required
                />
              </label>

              <label className="rb-train-field">
                <span>Departure time</span>
                <Input name="departureTime" required type="time" />
                <small>Enter Bangladesh local time.</small>
              </label>

              <label className="rb-train-field">
                <span>Arrival time</span>
                <Input name="arrivalTime" required type="time" />
                <small>Enter Bangladesh local time.</small>
              </label>

              <label className="rb-train-field rb-train-field-wide">
                <span>Fare (BDT)</span>
                <Input
                  min="0"
                  name="fare"
                  placeholder="0.00"
                  required
                  step="0.01"
                  type="number"
                />
              </label>
            </div>

            <div className="rb-train-form-footer">
              <p>
                <Info size={15} aria-hidden="true" />
                This form is for review only. It does not save to the database.
              </p>
              <Button
                className="rb-train-submit"
                type="submit"
                data-icon="inline-end"
              >
                Review train details
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </form>

          {draft ? (
            <section
              className="rb-train-review"
              aria-labelledby="rb-train-review-title"
              role="status"
            >
              <div>
                <h3 id="rb-train-review-title">Details ready for review</h3>
                <p>
                  No train has been saved. Database submission is not connected.
                </p>
              </div>
              <dl>
                <div>
                  <dt>Train</dt>
                  <dd>{draft.name}</dd>
                </div>
                <div>
                  <dt>Route</dt>
                  <dd>
                    {draft.origin} to {draft.destination}
                  </dd>
                </div>
                <div>
                  <dt>Departure</dt>
                  <dd>{draft.departureTime}</dd>
                </div>
                <div>
                  <dt>Arrival</dt>
                  <dd>{draft.arrivalTime}</dd>
                </div>
                <div>
                  <dt>Fare</dt>
                  <dd>BDT {draft.fare}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </section>

        <aside className="rb-train-capacity-note">
          <span>Train capacity</span>
          <strong>100 seats</strong>
          <p>Capacity is fixed for every train and cannot be changed.</p>
        </aside>
      </div>
    </div>
  )
}
