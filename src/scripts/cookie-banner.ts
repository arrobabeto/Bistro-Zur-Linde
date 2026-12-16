const SHOW_DELAY_MS = 2000
/** localStorage key — calendar day `YYYY-MM-DD` in the visitor's local timezone. */
export const COOKIE_BANNER_STORAGE_KEY = "bistro-cookie-banner-dismissed-on"
/** First-party cookie backup (same day value). */
export const COOKIE_BANNER_COOKIE_NAME = "bistro_cookie_banner_day"

export function todayKey(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function secondsUntilEndOfLocalDay(now = new Date()): number {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return Math.max(60, Math.floor((end.getTime() - now.getTime()) / 1000))
}

function readCookie(name: string): string | null {
  try {
    const match = document.cookie.match(
      new RegExp(
        `(?:^|;\\s*)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`,
      ),
    )
    const value = match?.[1]
    return value ? decodeURIComponent(value) : null
  } catch {
    return null
  }
}

function writeDayCookie(day: string): void {
  try {
    const maxAge = secondsUntilEndOfLocalDay()
    document.cookie = `${COOKIE_BANNER_COOKIE_NAME}=${encodeURIComponent(day)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`
  } catch {
    // ignore
  }
}

export function readDismissedDay(): string | null {
  try {
    const fromLs = localStorage.getItem(COOKIE_BANNER_STORAGE_KEY)
    if (fromLs) return fromLs
  } catch {
    // private / blocked
  }
  return readCookie(COOKIE_BANNER_COOKIE_NAME)
}

export function wasDismissedToday(): boolean {
  return readDismissedDay() === todayKey()
}

export function markDismissedToday(): void {
  const day = todayKey()
  try {
    localStorage.setItem(COOKIE_BANNER_STORAGE_KEY, day)
  } catch {
    // private / blocked — cookie still set below
  }
  writeDayCookie(day)
}

/** sessionStorage key — «Ablehnen» keeps non-essential cookies off until the tab closes. */
export const COOKIE_CONSENT_SESSION_KEY = "bistro-cookie-consent-session"

export function wasRejectedThisSession(): boolean {
  try {
    return sessionStorage.getItem(COOKIE_CONSENT_SESSION_KEY) === "denied"
  } catch {
    return false
  }
}

type ConsentGtag = (...args: unknown[]) => void

export function markRejectedThisSession(): void {
  try {
    sessionStorage.setItem(COOKIE_CONSENT_SESSION_KEY, "denied")
  } catch {
    // private / blocked — consent stays denied by default
  }
  // GTM may already be running on this page: confirm every storage as denied.
  const gtag = (window as unknown as { gtag?: ConsentGtag }).gtag
  gtag?.("consent", "update", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  })
}

export function clearDismissedFlagForTests(): void {
  try {
    localStorage.removeItem(COOKIE_BANNER_STORAGE_KEY)
  } catch {
    // ignore
  }
  try {
    document.cookie = `${COOKIE_BANNER_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`
  } catch {
    // ignore
  }
}

export function initCookieBanner(root: ParentNode = document): void {
  const banner = root.querySelector<HTMLElement>("[data-cookie-banner]")
  if (!banner) return

  // Already handled by the inline bootstrap, or answered earlier.
  if (
    document.documentElement.hasAttribute("data-cookie-banner-dismissed") ||
    wasDismissedToday() ||
    wasRejectedThisSession()
  ) {
    banner.remove()
    return
  }

  if (banner.dataset.cookieBannerBound === "1") return
  banner.dataset.cookieBannerBound = "1"

  let dismissed = false

  const show = (): void => {
    if (dismissed || wasDismissedToday() || wasRejectedThisSession()) return
    banner.hidden = false
    banner.setAttribute("aria-hidden", "false")
  }

  const close = (remember: () => void): void => {
    if (dismissed) return
    dismissed = true
    remember()
    document.documentElement.setAttribute("data-cookie-banner-dismissed", "1")
    clearTimeout(timer)
    banner.hidden = true
    banner.setAttribute("aria-hidden", "true")
    banner.remove()
  }

  const timer = setTimeout(show, SHOW_DELAY_MS)

  const accept = (): void => close(markDismissedToday)
  const reject = (): void => close(markRejectedThisSession)

  banner
    .querySelector("[data-cookie-banner-dismiss]")
    ?.addEventListener("click", accept)
  banner
    .querySelector("[data-cookie-banner-reject]")
    ?.addEventListener("click", reject)

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !banner.hidden) accept()
  })
}
