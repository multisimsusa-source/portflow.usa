import { expect, test } from "@playwright/test"

import { expectNoHorizontalOverflow, run, sql, watchErrors } from "./helpers"

test.describe("public site", () => {
  test("home renders and the area code updates the map", async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto("/")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.getByRole("heading", { name: "Carriers and prices" })).toBeVisible()

    const states = page.getByRole("group", { name: "US states" })
    const areaCode = page.getByRole("textbox", { name: "Area code", exact: true })
    await expect(states.getByRole("button", { name: /^Illinois:/ })).toHaveAttribute("aria-pressed", "true")

    await areaCode.fill("713")
    await expect(page.getByText("713 is in Texas")).toBeVisible()
    await expect(states.getByRole("button", { name: /^Texas:/ })).toHaveAttribute("aria-pressed", "true")
    await expect(states.getByRole("button", { name: /^Illinois:/ })).toHaveAttribute("aria-pressed", "false")

    await areaCode.fill("123")
    await expect(page.getByText("US area codes start with 2 to 9")).toBeVisible()
    await expect(states.getByRole("button", { pressed: true })).toHaveCount(0)

    // Clicking a state fills the field with one of its codes.
    await states.getByRole("button", { name: /^New York:/ }).click()
    await expect(areaCode).not.toHaveValue("123")
    await expect(states.getByRole("button", { name: /^New York:/ })).toHaveAttribute("aria-pressed", "true")

    expect(errors).toEqual([])
  })

  test("a carrier page opens from the rate card", async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto("/")
    const rateCard = page.locator("#carriers")
    await rateCard.getByRole("link", { name: /Verizon/ }).click()
    await expect(page).toHaveURL(/\/carriers\/verizon$/)
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Verizon")
    await expect(page.getByRole("main").getByText("$14.00").first()).toBeVisible()
    expect(errors).toEqual([])
  })

  test("carriers menu lists every carrier and opens its page", async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto("/about")
    const nav = page.getByRole("navigation", { name: "Main" })
    await nav.getByRole("button", { name: "Carriers" }).click()
    const panel = page.getByRole("group", { name: "Carriers" })
    await expect(panel.getByRole("link", { name: /Verizon/ })).toBeVisible()
    await expect(panel.getByRole("link", { name: "All carriers and prices" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(panel).toBeHidden()
    await expect(nav.getByRole("button", { name: "Carriers" })).toBeFocused()

    await nav.getByRole("button", { name: "Carriers" }).click()
    await panel.getByRole("link", { name: /Verizon/ }).click()
    await expect(page).toHaveURL(/\/carriers\/verizon$/)
    await expect(panel).toBeHidden()
    expect(errors).toEqual([])
  })

  test("request access: validation, then a saved request", async ({ page }) => {
    sql(`delete from public.rate_limits where key like 'access:%'`)
    const errors = watchErrors(page)
    await page.goto("/request-access")
    await page.getByRole("button", { name: "Request access" }).click()
    await expect(page.getByText("Enter your business name.", { exact: true }).first()).toBeVisible()
    await expect(page.getByText("Enter your name.", { exact: true }).first()).toBeVisible()
    await expect(page.getByText("Enter your email address.", { exact: true }).first()).toBeVisible()
    await expect(page.getByText("Enter a phone or WhatsApp number.", { exact: true }).first()).toBeVisible()
    // The summary counts the problems and focus lands on the first one.
    await expect(page.getByText("Check the 4 fields marked below.")).toBeVisible()
    await expect(page.getByLabel("Business name")).toBeFocused()

    const email = `e2e-access-${run}@example.test`
    await page.getByLabel("Business name").fill(`E2E Wireless ${run}`)
    await page.getByLabel("Your name").fill("Test Dealer")
    await page.getByLabel("Phone or WhatsApp").fill("+1 312 555 0100")
    await page.getByLabel("Email").fill("not-an-email")
    await page.getByRole("button", { name: "Request access" }).click()
    await expect(page.getByText("Enter a valid email address.", { exact: true }).first()).toBeVisible()
    // Values typed before survive the error.
    await expect(page.getByLabel("Business name")).toHaveValue(`E2E Wireless ${run}`)

    await page.getByLabel("Email").fill(email)
    // The whole card is the control; click it like a person would.
    const tMobile = page.getByRole("checkbox", { name: "T-Mobile" })
    await page.getByRole("group", { name: "Carriers you need" }).getByText("T-Mobile", { exact: true }).click()
    await expect(tMobile).toBeChecked()
    await page.getByRole("button", { name: "Request access" }).click()
    await expect(page.getByRole("heading", { name: "Request received" })).toBeVisible()

    expect(sql(`select status || '|' || carriers from public.access_requests where email = '${email}'`)).toBe("pending|T-Mobile")
    expect(errors).toEqual([])
  })

  test("contact form sends a message", async ({ page }) => {
    sql(`delete from public.rate_limits where key like 'contact:%'`)
    const errors = watchErrors(page)
    await page.goto("/contact")
    await page.getByRole("button", { name: "Send message" }).click()
    await expect(page.getByText("Write a short message.", { exact: true }).first()).toBeVisible()

    const email = `e2e-contact-${run}@example.test`
    await page.getByLabel("Your name").fill("Test Visitor")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Message").fill("Do you have 713 numbers on Verizon?")
    await page.getByRole("button", { name: "Send message" }).click()
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible()
    expect(sql(`select count(*) from public.contact_messages where email = '${email}'`)).toBe("1")
    expect(errors).toEqual([])
  })

  test.describe("at 375px", () => {
    test.use({ viewport: { width: 375, height: 812 } })
    test("the menu sheet lists carriers and closes on a pick", async ({ page }) => {
      const errors = watchErrors(page)
      await page.goto("/")
      await page.getByRole("button", { name: "Open menu" }).click()
      const sheet = page.getByRole("dialog", { name: "Menu" })
      await sheet.getByRole("button", { name: "Carriers" }).click()
      await sheet.getByRole("link", { name: /T-Mobile/ }).click()
      await expect(page).toHaveURL(/\/carriers\/t-mobile$/)
      await expect(sheet).toBeHidden()
      expect(errors).toEqual([])
    })
    for (const path of ["/", "/carriers/t-mobile", "/how-it-works", "/faq", "/about", "/contact", "/request-access", "/login"]) {
      test(`no horizontal overflow on ${path}`, async ({ page }) => {
        const errors = watchErrors(page)
        await page.goto(path)
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
        await expectNoHorizontalOverflow(page)
        expect(errors).toEqual([])
      })
    }
  })
})
