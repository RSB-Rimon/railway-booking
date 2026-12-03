import Navbar from "@/components/navbar"
import DashboardNav from "@/components/dashboard-nav"

import "./dashboard.css"

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="rb-dashboard-shell">
      <Navbar isDashboardPage />
      <div className="rb-dashboard-frame">
        <aside className="rb-dashboard-sidebar">
          <div className="rb-dashboard-workspace">
            <span>Workspace</span>
            <strong>Administration</strong>
          </div>
          <DashboardNav />
          <p className="rb-dashboard-sidebar-note">
            Access controls will be added as each staff area is completed.
          </p>
        </aside>
        <main className="rb-dashboard-main">{children}</main>
      </div>
    </div>
  )
}
