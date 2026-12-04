import Link from "next/link"
import { TicketCheck, TrainFront, UsersRound } from "lucide-react"
import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/server-session"

const dashboardSections = [
  {
    title: "Users and roles",
    description: "Assign Passenger, Operator, or Admin access to an account.",
    href: "/dashboard/users",
    label: "Manage users",
    icon: UsersRound,
    available: true,
    adminOnly: true,
  },
  {
    title: "Train management",
    description: "Create trains and update their schedule or fare.",
    href: "/dashboard/trains",
    label: "Manage train services",
    icon: TrainFront,
    available: true,
    adminOnly: false,
  },
  {
    title: "Booking administration",
    description: "Review booking records across passengers.",
    href: "/dashboard/bookings",
    label: "Open booking administration",
    icon: TicketCheck,
    available: false,
    adminOnly: false,
  },
]

export default async function DashboardPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect("/")
  }

  const visibleSections = dashboardSections.filter(
    (section) => !section.adminOnly || user.role === "ADMIN"
  )

  return (
    <div className="rb-dashboard-content">
      <header className="rb-dashboard-heading">
        <p>Administration</p>
        <h1>Dashboard</h1>
        <span>Manage the people and services behind Railbondhu.</span>
      </header>

      <section aria-labelledby="dashboard-sections-title">
        <div className="rb-dashboard-section-heading">
          <h2 id="dashboard-sections-title">Administration areas</h2>
          <p>Choose an area to continue.</p>
        </div>
        <div className="rb-dashboard-cards">
          {visibleSections.map((section) => {
            const Icon = section.icon

            return (
              <article
                className="rb-dashboard-card"
                key={section.href}
                data-available={section.available}
              >
                <span className="rb-dashboard-card-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div>
                  <h3>{section.title}</h3>
                  <p>{section.description}</p>
                </div>
                <Link href={section.href}>{section.label}</Link>
                {!section.available ? (
                  <span className="rb-dashboard-coming-soon">Coming later</span>
                ) : null}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
