"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

import stationImage from "@/assets/Photo___Kamalapur_Railway_Station.png"
import Navbar from "@/components/navbar"
import { authClient } from "@/lib/auth-client"
import { buildAuthPageHref, getBookingReturnPath } from "@/lib/auth-redirect"

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageContent />
    </Suspense>
  )
}

function SignupPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const returnPath = getBookingReturnPath(searchParams.get("next"))
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage("")
    setSubmitting(true)

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    try {
      const { error } = await authClient.signUp.email({ name, email, password })

      if (error) {
        setErrorMessage(
          error.message ?? "Sign up failed. Review your details and try again."
        )
        return
      }

      router.replace(returnPath ?? "/")
      router.refresh()
    } catch (error) {
      console.error("Signup request failed", error)
      setErrorMessage(
        "We couldn't reach Railbondhu. Check your connection and try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rb-signup-shell">
      <Navbar authReturnTo={returnPath} isSignupPage />
      <main className="rb-signup-page">
        <div className="rb-signup-layout">
          <section
            className="rb-signup-visual"
            aria-label="Travel with Railbondhu"
          >
            <Image
              className="rb-signup-image"
              src={stationImage}
              alt=""
              fill
              priority
              sizes="(max-width: 760px) 100vw, 48vw"
            />
            <div className="rb-signup-visual-copy">
              <span className="rb-signup-accent" aria-hidden="true" />
              <p>From the platform to your destination.</p>
              <h1>Make every journey a little easier.</h1>
            </div>
          </section>

          <section
            className="rb-signup-form-panel"
            aria-labelledby="signup-title"
          >
            <div className="rb-signup-form-wrap">
              <p className="rb-signup-kicker">Your Railbondhu account</p>
              <h2 id="signup-title">Create your account</h2>
              <p className="rb-signup-intro">
                Sign up to plan and manage your train journeys.
              </p>

              <form className="rb-signup-form" onSubmit={handleSubmit}>
                <label className="rb-signup-field">
                  <span>Your name</span>
                  <input
                    autoComplete="name"
                    name="name"
                    placeholder="Enter your name"
                    required
                  />
                </label>

                <label className="rb-signup-field">
                  <span>Email address</span>
                  <input
                    autoComplete="email"
                    name="email"
                    placeholder="you@example.com"
                    required
                    type="email"
                  />
                </label>

                <label className="rb-signup-field">
                  <span>Password</span>
                  <span className="rb-signup-password-wrap">
                    <input
                      autoComplete="new-password"
                      maxLength={128}
                      minLength={8}
                      name="password"
                      placeholder="At least 8 characters"
                      required
                      type={passwordVisible ? "text" : "password"}
                    />
                    <button
                      aria-label={
                        passwordVisible ? "Hide password" : "Show password"
                      }
                      className="rb-password-toggle"
                      onClick={() => setPasswordVisible((visible) => !visible)}
                      type="button"
                    >
                      {passwordVisible ? (
                        <EyeOff size={18} aria-hidden="true" />
                      ) : (
                        <Eye size={18} aria-hidden="true" />
                      )}
                    </button>
                  </span>
                </label>

                {errorMessage ? (
                  <p className="rb-signup-error" role="alert">
                    {errorMessage}
                  </p>
                ) : null}

                <button
                  className="rb-signup-submit"
                  disabled={submitting}
                  type="submit"
                >
                  {submitting ? "Creating account..." : "Create account"}
                </button>
              </form>

              <p className="rb-signup-role-note">
                Every new account starts with Passenger access.
              </p>
              <p className="rb-signup-role-note">
                Already have an account?{" "}
                <Link href={buildAuthPageHref("/login", returnPath)}>
                  Log in
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
