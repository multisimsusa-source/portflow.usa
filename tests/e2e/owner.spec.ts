import { expect, test } from "@playwright/test"

import { balance, carrierId, ensureBalance, ids, pageAs, placeOrderAs, run, sql } from "./helpers"

test.describe("owner console", () => {
  test.use({ storageState: "tests/e2e/.auth/owner.json" })

  test("approving an access request creates a dealer, and added funds show in the balance", async ({ page }) => {
    const business = `E2E Approve ${run}`
    const email = `e2e-approve-${run}@example.test`
    sql(`insert into public.access_requests (name, business_name, email, phone, carriers)
         values ('Approve Test', '${business}', '${email}', '+1 312 555 0101', 'Verizon')`)

    await page.goto("/admin/requests")
    const card = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: business }) })
    await card.getByRole("button", { name: "Approve" }).click()
    const dialog = page.getByRole("alertdialog")
    await expect(dialog).toContainText(`Approve ${business}?`)
    await dialog.getByRole("button", { name: "Approve and send invite" }).click()
    await expect(card).toHaveCount(0)

    const dealerId = sql(`select d.profile_id from public.dealers d join public.profiles p on p.id = d.profile_id
                          where p.email = '${email}' and p.role = 'dealer' and d.business_name = '${business}'`)
    expect(dealerId).toMatch(/^[0-9a-f-]{36}$/)
    expect(sql(`select status from public.access_requests where email = '${email}'`)).toBe("approved")

    await page.getByRole("tab", { name: "Decided" }).or(page.getByRole("link", { name: "Decided" })).first().click()
    await page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: business }) })
      .getByRole("link", { name: "Open dealer" })
      .click()
    await expect(page).toHaveURL(new RegExp(`/admin/dealers/${dealerId}`))
    await expect(page.getByRole("heading", { level: 1, name: business })).toBeVisible()
    await expect(page.getByText("$0.00").first()).toBeVisible()

    const addFunds = page.locator("form").filter({ has: page.getByRole("heading", { name: "Add funds" }) })
    await addFunds.getByLabel("Amount in dollars").fill("25")
    await addFunds.getByLabel("Payment reference").fill(`Wire ${run}`)
    await addFunds.getByRole("button", { name: "Add funds and email dealer" }).click()
    // Money asks first, naming the amount and the dealer.
    const confirm = page.getByRole("alertdialog")
    await expect(confirm).toContainText(`Add $25.00 to ${business}'s wallet?`)
    await confirm.getByRole("button", { name: "Add $25.00" }).click()
    await expect(page.getByRole("region", { name: "Notifications" }).getByText("Funds added and the dealer has been emailed.")).toBeVisible()
    await expect.poll(() => balance(dealerId)).toBe(2500)
  })

  test("clicking anywhere on a dealer row opens the dealer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/admin/dealers")
    // The balance cell, away from the name link: the row's overlay must carry the click.
    const box = await page.locator("tbody tr").first().locator("td").nth(3).boundingBox()
    expect(box).not.toBeNull()
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await expect(page).toHaveURL(/\/admin\/dealers\/[0-9a-f-]{36}$/)
    await expect(page.locator("form").filter({ has: page.getByRole("heading", { name: "Add funds" }) })).toBeVisible()
  })

  test("clicking a carrier row opens the carrier, and its move buttons stay clickable", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto("/admin/carriers")
    const row = page.locator("tbody tr").first()
    // The move button cell sits above the row overlay: the topmost element there is the button.
    const button = row.getByRole("button", { name: /down$/ })
    const target = await button.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
      return el.contains(hit)
    })
    expect(target).toBe(true)
    const box = await row.locator("td").nth(1).boundingBox()
    expect(box).not.toBeNull()
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2)
    await expect(page).toHaveURL(/\/admin\/carriers\/[0-9a-f-]{36}$/)
  })

  test("a dealer price change applies to new orders only", async ({ browser, page }) => {
    ensureBalance(ids.dealer, 30_000)
    const verizon = carrierId("verizon")
    sql(`delete from public.dealer_prices where dealer_id = '${ids.dealer}' and carrier_id = '${verizon}'`)
    try {
      const oldOrder = placeOrderAs(ids.dealer, "verizon", 1)
      expect(sql(`select unit_price_cents from public.orders where number = ${oldOrder}`)).toBe("1400")

      await page.goto(`/admin/dealers/${ids.dealer}?tab=prices`)
      const field = page.getByRole("textbox", { name: "Verizon price for this dealer" })
      await field.fill("15.25")
      await page.locator("form").filter({ has: field }).getByRole("button", { name: "Save" }).click()
      await expect.poll(() => sql(`select price_cents from public.dealer_prices where dealer_id = '${ids.dealer}' and carrier_id = '${verizon}'`)).toBe("1525")

      // The earlier order keeps its price; the order form and a new order use the new one.
      expect(sql(`select unit_price_cents from public.orders where number = ${oldOrder}`)).toBe("1400")
      const dealer = await pageAs(browser, "dealer")
      await dealer.page.goto("/portal/new")
      await expect(dealer.page.getByRole("radio", { name: "Verizon, $15.25 each" })).toBeAttached()
      await dealer.context.close()
      const newOrder = placeOrderAs(ids.dealer, "verizon", 1)
      expect(sql(`select unit_price_cents from public.orders where number = ${newOrder}`)).toBe("1525")
    } finally {
      sql(`delete from public.dealer_prices where dealer_id = '${ids.dealer}' and carrier_id = '${verizon}'`)
    }
  })

  test("switching a carrier off removes it from the site and the order form", async ({ browser, page }) => {
    const id = carrierId("boost-mobile")
    try {
      await page.goto(`/admin/carriers/${id}`)
      await page.getByRole("button", { name: "Switch off" }).click()
      const dialog = page.getByRole("alertdialog")
      await dialog.getByRole("button", { name: "Switch off" }).click()
      await expect(page.getByRole("button", { name: "Switch on" })).toBeVisible()
      expect(sql(`select active from public.carriers where id = '${id}'`)).toBe("f")

      const visitor = await browser.newContext({ storageState: { cookies: [], origins: [] } })
      const site = await visitor.newPage()
      await site.goto("/")
      await expect(site.locator("#carriers").getByRole("link", { name: /T-Mobile/ })).toBeVisible()
      await expect(site.locator("#carriers").getByRole("link", { name: /Boost Mobile/ })).toHaveCount(0)
      const res = await site.goto("/carriers/boost-mobile")
      expect(res?.status()).toBe(404)
      await visitor.close()

      const dealer = await pageAs(browser, "dealer")
      await dealer.page.goto("/portal/new")
      await expect(dealer.page.getByRole("radio", { name: /^T-Mobile,/ })).toBeAttached()
      await expect(dealer.page.getByRole("radio", { name: /^Boost Mobile,/ })).toHaveCount(0)
      await dealer.context.close()

      // And back on from the console.
      await page.getByRole("button", { name: "Switch on" }).click()
      await expect(page.getByRole("button", { name: "Switch off" })).toBeVisible()
      expect(sql(`select active from public.carriers where id = '${id}'`)).toBe("t")
    } finally {
      sql(`update public.carriers set active = true where id = '${id}'`)
    }
  })
})
