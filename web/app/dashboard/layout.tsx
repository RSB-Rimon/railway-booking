import Navbar from "@/components/navbar"
import DashboardNav from "@/components/dashboard-nav"
import DashboardUserProfile from "@/components/dashboard-user-profile"
import { getCurrentUser } from "@/lib/server-session"
import { isStaffRole } from "@/lib/user-role"
import { redirect } from "next/navigation"

import "./dashboard.css"

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getCurrentUser()
  if (!user || !isStaffRole(user.role)) {
    redirect("/")
  }

  return (
    <div className="rb-dashboard-shell">
      <Navbar isDashboardPage />
      <div className="rb-dashboard-frame">
        <aside className="rb-dashboard-sidebar">
          <div className="rb-dashboard-workspace">
            <span>Workspace</span>
            <strong>Administration</strong>
          </div>
          <DashboardNav role={user.role} />
          <DashboardUserProfile user={user} />
        </aside>
        <main className="rb-dashboard-main">{children}</main>
      </div>
    </div>
  )
}
