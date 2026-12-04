import { UserRound } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { SessionUser } from "@/lib/server-session"

export default function DashboardUserProfile({ user }: { user: SessionUser }) {
  return (
    <div
      className="rb-dashboard-user-profile"
      role="group"
      aria-label="Current user"
    >
      <Avatar className="rb-dashboard-user-avatar">
        {user.image ? <AvatarImage alt="" src={user.image} /> : null}
        <AvatarFallback className="rb-dashboard-user-fallback">
          <UserRound size={18} aria-hidden="true" />
        </AvatarFallback>
      </Avatar>
      <div className="rb-dashboard-user-details">
        <span className="rb-dashboard-user-name">{user.name}</span>
        <span className="rb-dashboard-user-email">{user.email}</span>
      </div>
    </div>
  )
}
