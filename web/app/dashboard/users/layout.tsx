import { getCurrentUser } from "@/lib/server-session"
import { redirect } from "next/navigation"

export default async function UserRolesLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/")
  }

  if (user.role !== "ADMIN") {
    redirect("/dashboard")
  }

  return children
}
