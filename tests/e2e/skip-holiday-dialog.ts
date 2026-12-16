import type { Page } from "@playwright/test"

/**
 * The home page opens a modal holiday-hours dialog that makes the rest of the
 * page inert. Specs that exercise other home UI mark it as dismissed today.
 */
export async function skipHolidayDialog(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const now = new Date()
    const day = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-")
    localStorage.setItem("bistro-holiday-hours-dismissed-on", day)
  })
}
