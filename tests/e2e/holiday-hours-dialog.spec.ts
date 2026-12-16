import { expect, test, type Page } from "@playwright/test"

const STORAGE_KEY = "bistro-holiday-hours-dismissed-on"
const COOKIE_NAME = "bistro_holiday_hours_day"

async function openFreshHome(page: Page): Promise<void> {
  await page.goto("/")
  await page.evaluate(
    ({ storageKey, cookieName }) => {
      localStorage.removeItem(storageKey)
      document.cookie = `${cookieName}=; Path=/; Max-Age=0; SameSite=Lax`
    },
    { storageKey: STORAGE_KEY, cookieName: COOKIE_NAME },
  )
  await page.reload()
}

test.describe("holiday hours dialog", () => {
  test("opens on home with the Festtage notice", async ({ page }) => {
    await openFreshHome(page)
    const dialog = page.getByTestId("holiday-hours-dialog")

    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("heading", { level: 2 })).toHaveText(
      /Unsere Öffnungszeiten\s+über die Festtage/,
    )
    await expect(dialog.getByText("24.–26. Dezember 2026")).toBeVisible()
    await expect(dialog.getByText("Geöffnet")).toBeVisible()
    await expect(dialog.getByText("Geschlossen")).toHaveCount(2)
  })

  test("close button dismisses it and it stays closed for the day", async ({
    page,
  }) => {
    await openFreshHome(page)
    const dialog = page.getByTestId("holiday-hours-dialog")

    await dialog.getByRole("button", { name: "Schliessen" }).click()
    await expect(dialog).toHaveCount(0)

    const stored = await page.evaluate(
      ({ storageKey, cookieName }) => ({
        ls: localStorage.getItem(storageKey),
        cookie: document.cookie.includes(cookieName),
      }),
      { storageKey: STORAGE_KEY, cookieName: COOKIE_NAME },
    )
    expect(stored.ls).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(stored.cookie).toBe(true)

    await page.reload()
    await expect(page.getByTestId("holiday-hours-dialog")).toHaveCount(0)
  })

  test("Escape dismisses it", async ({ page }) => {
    await openFreshHome(page)
    const dialog = page.getByTestId("holiday-hours-dialog")

    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
  })

  test("clicking the scrim dismisses it", async ({ page }) => {
    await openFreshHome(page)
    const dialog = page.getByTestId("holiday-hours-dialog")

    await expect(dialog).toBeVisible()
    await page.mouse.click(4, 4)
    await expect(dialog).toHaveCount(0)
  })

  test("does not render on non-home pages", async ({ page }) => {
    await page.goto("/bistro")
    await expect(page.getByTestId("holiday-hours-dialog")).toHaveCount(0)
  })
})
