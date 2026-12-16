import { todayKey } from "~/scripts/cookie-banner"

/** localStorage key — calendar day `YYYY-MM-DD` in the visitor's local timezone. */
export const HOLIDAY_DIALOG_STORAGE_KEY = "bistro-holiday-hours-dismissed-on"
/** First-party cookie backup (same day value). */
export const HOLIDAY_DIALOG_COOKIE_NAME = "bistro_holiday_hours_day"

function readDismissedDay(): string | null {
  try {
    const fromLs = localStorage.getItem(HOLIDAY_DIALOG_STORAGE_KEY)
    if (fromLs) return fromLs
  } catch {
    // private / blocked
  }
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${HOLIDAY_DIALOG_COOKIE_NAME}=([^;]*)`),
  )
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function markDismissedToday(): void {
  const day = todayKey()
  try {
    localStorage.setItem(HOLIDAY_DIALOG_STORAGE_KEY, day)
  } catch {
    // private / blocked — cookie still set below
  }
  const end = new Date()
  const secondsLeft = Math.max(
    60,
    Math.floor(
      (new Date(
        end.getFullYear(),
        end.getMonth(),
        end.getDate() + 1,
      ).getTime() -
        end.getTime()) /
        1000,
    ),
  )
  document.cookie = `${HOLIDAY_DIALOG_COOKIE_NAME}=${encodeURIComponent(day)}; Path=/; Max-Age=${secondsLeft}; SameSite=Lax`
}

export function initHolidayHoursDialog(root: ParentNode = document): void {
  const dialog = root.querySelector<HTMLDialogElement>(
    "[data-holiday-hours-dialog]",
  )
  if (!dialog) return

  if (readDismissedDay() === todayKey()) {
    dialog.remove()
    return
  }

  dialog.addEventListener("close", () => {
    markDismissedToday()
    dialog.remove()
  })

  dialog
    .querySelector("[data-holiday-hours-close]")
    ?.addEventListener("click", () => dialog.close())

  // Clicks on the backdrop target the <dialog> itself (it has no padding).
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close()
  })

  dialog.showModal()
}
