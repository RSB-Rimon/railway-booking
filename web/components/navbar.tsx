"use client"

import { useRef, useState } from "react"
import { Menu, TrainFront, X } from "lucide-react"

const navigation = [
  { label: "Search trains", href: "#booking-search" },
  { label: "Popular routes", href: "#popular-routes" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Help", href: "#help" },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  function closeMenu() {
    setMenuOpen(false)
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
        <a className="rb-brand" href="#home" aria-label="Railbondhu home">
          <span className="rb-brand-mark" aria-hidden="true">
            <TrainFront size={20} strokeWidth={1.9} />
          </span>
          <span className="rb-brand-name">Railbondhu</span>
        </a>

        <nav className="rb-desktop-nav" aria-label="Main navigation">
          {navigation.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              aria-current={index === 0 ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="rb-header-actions">
          <a className="rb-sign-in" href="#login">
            Log in
          </a>
          <a className="rb-create-account" href="#signup">
            Sign up
          </a>
          <button
            ref={menuButtonRef}
            className="rb-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="rb-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <nav
        className="rb-mobile-nav"
        id="rb-mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {navigation.map((item, index) => (
          <a
            key={item.label}
            href={item.href}
            aria-current={index === 0 ? "page" : undefined}
            onClick={closeMenu}
          >
            {item.label}
          </a>
        ))}
        <a href="#login" onClick={closeMenu}>
          Log in
        </a>
      </nav>
    </header>
  )
}
