"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

import TrainForm from "@/components/dashboard/train-form"

export default function NewTrainPage() {
  const router = useRouter()

  return (
    <div className="mx-auto w-full max-w-[980px]">
      <Link
        className="mb-6 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[var(--rb-muted)] hover:text-[var(--rb-forest)] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rb-forest)]"
        href="/dashboard/trains"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to trains
      </Link>

      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold text-[var(--rb-forest)]">
          Train management
        </p>
        <h1 className="text-3xl font-[var(--font-plus-jakarta)] font-bold tracking-[-0.045em] text-[var(--rb-ink)] sm:text-4xl">
          Add a train service
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--rb-muted)]">
          Enter the route, schedule, and fare for this service.
        </p>
      </header>

      <TrainForm onSaved={() => router.push("/dashboard/trains")} />
    </div>
  )
}
