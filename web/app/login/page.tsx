"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

import stationImage from "@/assets/Photo___Kamalapur_Railway_Station.png"
import Navbar from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { buildAuthPageHref, getBookingReturnPath } from "@/lib/auth-redirect"
import { isStaffRole, isUserRole } from "@/lib/user-role"

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  )
}

function LoginPageContent() {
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
    const email = String(formData.get("email") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      })

      if (error) {
        setErrorMessage(error.message ?? "Sign-in failed. Check your details.")
        return
      }

      const role = data && "role" in data.user ? data.user.role : undefined
      if (!isUserRole(role)) {
        setErrorMessage(
          "We couldn't verify your account access. Please try again."
        )
        return
      }

      router.replace(isStaffRole(role) ? "/dashboard" : (returnPath ?? "/"))
      router.refresh()
    } catch (error) {
      console.error("Sign-in request failed", error)
      setErrorMessage(
        "We couldn't reach Railbondhu. Check your connection and try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rb-login-shell">
      <Navbar authReturnTo={returnPath} isLoginPage />
      <main className="rb-login-page">
        <div className="rb-login-layout">
          <section className="rb-login-visual" aria-label="Kamalapur station">
            <Image
              className="rb-login-image"
              src={stationImage}
              alt=""
              fill
              priority
              sizes="(max-width: 760px) 100vw, 48vw"
            />
            <div className="rb-login-visual-copy">
              <span className="rb-login-accent" aria-hidden="true" />
              <p>Pick up where your journey left off.</p>
              <h1>Your next trip starts here.</h1>
            </div>
          </section>

          <section
            className="rb-login-form-panel"
            aria-labelledby="login-title"
          >
            <div className="rb-login-form-wrap">
              <p className="rb-login-kicker">Welcome back</p>
              <h2 id="login-title">Log in to Railbondhu</h2>
              <p className="rb-login-intro">
                Sign in to continue to your Railbondhu account.
              </p>

              <form className="rb-login-form" onSubmit={handleSubmit}>
                <label className="rb-login-field">
                  <span>Email address</span>
                  <input
                    autoComplete="email"
                    name="email"
                    placeholder="you@example.com"
                    required
                    type="email"
                  />
                </label>

                <label className="rb-login-field">
                  <span>Password</span>
                  <span className="rb-login-password-wrap">
                    <input
                      autoComplete="current-password"
                      maxLength={128}
                      name="password"
                      placeholder="Enter your password"
                      required
                      type={passwordVisible ? "text" : "password"}
                    />
                    <button
                      aria-label={
                        passwordVisible ? "Hide password" : "Show password"
                      }
                      className="rb-login-password-toggle"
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
                  <p className="rb-login-error" role="alert">
                    {errorMessage}
                  </p>
                ) : null}

                <Button
                  className="rb-login-submit"
                  disabled={submitting}
                  type="submit"
                >
                  {submitting ? "Signing in..." : "Log in"}
                </Button>
              </form>

              <p className="rb-login-note">
                New to Railbondhu?{" "}
                <Link href={buildAuthPageHref("/signup", returnPath)}>
                  Create an account
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
