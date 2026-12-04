"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  TicketCheck,
  TrainFront,
  UsersRound,
} from "lucide-react"
import type { UserRole } from "@/lib/user-role"

interface DashboardNavProps {
  role: UserRole
}

export default function DashboardNav({ role }: DashboardNavProps) {
  const pathname = usePathname()
  const navigation = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    ...(role === "ADMIN"
      ? [
          {
            label: "Users and roles",
            href: "/dashboard/users",
            icon: UsersRound,
          },
        ]
      : []),
    { label: "Train management", href: "/dashboard/trains", icon: TrainFront },
    {
      label: "Booking administration",
      href: "/dashboard/bookings",
      icon: TicketCheck,
    },
  ]

  return (
    <nav className="rb-dashboard-nav" aria-label="Dashboard navigation">
      {navigation.map((item) => {
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={pathname === item.href ? "page" : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
