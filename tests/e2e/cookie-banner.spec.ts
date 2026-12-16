import { expect, test, type Page } from "@playwright/test"
import { skipHolidayDialog } from "./skip-holiday-dialog"

const STORAGE_KEY = "bistro-cookie-banner-dismissed-on"
const COOKIE_NAME = "bistro_cookie_banner_day"

async function clearDismissFlag(page: Page): Promise<void> {
  await page.goto("/")
  await page.evaluate(
    ({ storageKey, cookieName }) => {
      localStorage.removeItem(storageKey)
      document.cookie = `${cookieName}=; Path=/; Max-Age=0; SameSite=Lax`
      document.documentElement.removeAttribute("data-cookie-banner-dismissed")
    },
    { storageKey: STORAGE_KEY, cookieName: COOKIE_NAME },
  )
  await page.reload()
}

test.describe("cookie banner", () => {
  test.beforeEach(async ({ page }) => {
    await skipHolidayDialog(page)
  })

  test("shows on home after 2s and stays dismissed for the day", async ({
    page,
  }) => {
    await clearDismissFlag(page)
    const banner = page.getByTestId("cookie-banner")
    await expect(banner).toBeHidden()

    await page.waitForTimeout(2100)
    await expect(banner).toBeVisible()
    await expect(banner.getByRole("heading", { level: 2 })).toHaveText(
      "Diese Website verwendet Cookies",
    )
    await expect(
      banner.getByRole("button", { name: "Einverstanden" }),
    ).toBeVisible()
    await expect(banner.getByRole("button", { name: "Ablehnen" })).toBeVisible()

    await banner.getByRole("button", { name: "Einverstanden" }).click()
    await expect(banner).toHaveCount(0)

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
    await page.waitForTimeout(2100)
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0)
  })

  test("dismisses with Escape and persists for the day", async ({ page }) => {
    await clearDismissFlag(page)
    const banner = page.getByTestId("cookie-banner")

    await page.waitForTimeout(2100)
    await expect(banner).toBeVisible()

    await page.keyboard.press("Escape")
    await expect(banner).toHaveCount(0)

    await page.reload()
    await page.waitForTimeout(2100)
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0)
  })

  test("persists via cookie when localStorage is unavailable", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const proto = Storage.prototype
      proto.setItem = () => {
        throw new Error("blocked")
      }
      proto.getItem = () => {
        throw new Error("blocked")
      }
      proto.removeItem = () => {
        throw new Error("blocked")
      }
    })

    await page.goto("/")
    await page.evaluate((cookieName) => {
      document.cookie = `${cookieName}=; Path=/; Max-Age=0; SameSite=Lax`
    }, COOKIE_NAME)
    await page.reload()

    const banner = page.getByTestId("cookie-banner")
    await page.waitForTimeout(2100)
    await expect(banner).toBeVisible()

    await banner.getByRole("button", { name: "Einverstanden" }).click()
    await expect(banner).toHaveCount(0)

    await page.reload()
    await page.waitForTimeout(2100)
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0)
  })

  test("Ablehnen keeps the banner closed for the session without a day-long flag", async ({
    page,
  }) => {
    await clearDismissFlag(page)
    await page.evaluate(() => sessionStorage.clear())
    await page.reload()
    const banner = page.getByTestId("cookie-banner")

    await page.waitForTimeout(2100)
    await expect(banner).toBeVisible()
    const box = await banner.boundingBox()
    expect(box?.height ?? 0).toBeLessThanOrEqual(170)

    await banner.getByRole("button", { name: "Ablehnen" }).click()
    await expect(banner).toHaveCount(0)

    const stored = await page.evaluate(
      ({ storageKey, cookieName }) => ({
        session: sessionStorage.getItem("bistro-cookie-consent-session"),
        day: localStorage.getItem(storageKey),
        cookie: document.cookie.includes(cookieName),
      }),
      { storageKey: STORAGE_KEY, cookieName: COOKIE_NAME },
    )
    expect(stored.session).toBe("denied")
    expect(stored.day).toBeNull()
    expect(stored.cookie).toBe(false)

    await page.reload()
    await page.waitForTimeout(2100)
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0)
  })

  test("does not render on non-home pages", async ({ page }) => {
    await page.goto("/bistro")
    await page.waitForTimeout(2100)
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0)
  })
})
