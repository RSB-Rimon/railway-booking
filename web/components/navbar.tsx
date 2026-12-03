"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Menu, TrainFront, UserRound, X } from "lucide-react"

import { authClient } from "@/lib/auth-client"

const navigation = [
  { label: "Search trains", href: "#booking-search" },
  { label: "Popular routes", href: "#popular-routes" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Help", href: "#help" },
]

export default function Navbar({
  isSignupPage = false,
  isDashboardPage = false,
}: {
  isSignupPage?: boolean
  isDashboardPage?: boolean
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState("")
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const isNestedPage = isSignupPage || isDashboardPage

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleSignOut() {
    setSignOutError("")
    setSigningOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        console.error("Sign out failed", error)
        setSignOutError("Sign out failed. Please try again.")
        return
      }

      closeMenu()
    } catch (error) {
      console.error("Sign out request failed", error)
      setSignOutError(
        "Could not reach the server. Check your connection and try again."
      )
    } finally {
      setSigningOut(false)
    }
  }

  function accountActions(mobile = false) {
    if (user) {
      return (
        <>
          <a
            className={mobile ? undefined : "rb-dashboard"}
            href="/dashboard"
            onClick={mobile ? closeMenu : undefined}
          >
            Dashboard
          </a>
          <button
            className={mobile ? "rb-mobile-sign-out" : "rb-sign-out"}
            disabled={signingOut}
            onClick={handleSignOut}
            type="button"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </>
      )
    }

    if (isPending) {
      return null
    }

    return (
      <a
        className={mobile ? undefined : "rb-sign-in"}
        href={isNestedPage ? "/#login" : "#login"}
        onClick={mobile ? closeMenu : undefined}
      >
        Log in
      </a>
    )
  }

  return (
    <header
      className="rb-header"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu()
          menuButtonRef.current?.focus()
        }
      }}
    >
      <div className="rb-header-inner">
        <a
          className="rb-brand"
          href={isNestedPage ? "/" : "#home"}
          aria-label="Railbondhu home"
        >
          <span className="rb-brand-mark" aria-hidden="true">
            <TrainFront size={20} strokeWidth={1.9} />
          </span>
          <span className="rb-brand-name">Railbondhu</span>
        </a>

        <nav className="rb-desktop-nav" aria-label="Main navigation">
          {navigation.map((item, index) => (
            <a
              key={item.label}
              href={isNestedPage ? `/${item.href}` : item.href}
              aria-current={index === 0 ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="rb-header-actions">
          {user ? (
            <>
              <a className="rb-user-summary" href="/dashboard">
                <span className="rb-user-avatar" aria-hidden="true">
                  {user.image ? (
                    <Image
                      alt=""
                      className="rb-avatar-image"
                      height={32}
                      src={user.image}
                      unoptimized
                      width={32}
                    />
                  ) : (
                    <UserRound size={18} aria-hidden="true" />
                  )}
                </span>
                <span className="rb-user-name">{user.name || user.email}</span>
              </a>
              <div className="rb-desktop-account-actions">
                {accountActions()}
              </div>
            </>
          ) : isPending ? (
            <span
              className="rb-auth-pending"
              aria-label="Checking account status"
            />
          ) : (
            <>
              <a
                className="rb-sign-in"
                href={isNestedPage ? "/#login" : "#login"}
              >
                Log in
              </a>
              <a className="rb-create-account" href="/signup">
                Sign up
              </a>
            </>
          )}
          <button
            ref={menuButtonRef}
            className="rb-menu-toggle"
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="rb-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {signOutError ? (
        <p className="rb-auth-error" role="alert">
          {signOutError}
        </p>
      ) : null}

      <nav
        className="rb-mobile-nav"
        id="rb-mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {navigation.map((item, index) => (
          <a
            key={item.label}
            href={isNestedPage ? `/${item.href}` : item.href}
            aria-current={index === 0 ? "page" : undefined}
            onClick={closeMenu}
          >
            {item.label}
          </a>
        ))}
        {accountActions(true)}
      </nav>
    </header>
  )
}
