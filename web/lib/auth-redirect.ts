const redirectOrigin = "https://railbondhu.invalid"

export function getBookingReturnPath(value: string | null): string | null {
  if (!value) {
    return null
  }

  try {
    const url = new URL(value, redirectOrigin)
    if (url.origin !== redirectOrigin || url.pathname !== "/booking") {
      return null
    }

    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return null
  }
}

export function buildAuthPageHref(
  page: "/login" | "/signup",
  returnPath: string | null
) {
  const safeReturnPath = getBookingReturnPath(returnPath)
  if (!safeReturnPath) {
    return page
  }

  const params = new URLSearchParams({ next: safeReturnPath })
  return `${page}?${params.toString()}`
}
