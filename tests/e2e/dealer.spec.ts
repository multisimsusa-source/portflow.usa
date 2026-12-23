import { expect, test, type Page, type Request } from "@playwright/test"

import { balance, emptyWallet, ensureBalance, fillAsService, formatPhone, ids, makeLines, sql } from "./helpers"

test.describe("dealer orders", () => {
  test.beforeAll(() => {
    ensureBalance(ids.dealer, 30_000)
    emptyWallet(ids.dealer2)
  })

  async function fillOrderForm(page: Page, carrier: string, quantity: number) {
    await page.goto("/portal/new")
    await page.getByRole("radio", { name: new RegExp(`^${carrier},`) }).check({ force: true })
    await page.getByLabel("Zip code").fill("60614")
    await page.getByLabel("Area code").fill("312")
    await page.getByLabel("Quantity").fill(String(quantity))
  }

  test.describe("with enough balance", () => {
    test.use({ storageState: "tests/e2e/.auth/dealer.json" })

    test("places an order once, even when submitted twice, and lines arrive live", async ({ page }) => {
      const before = balance(ids.dealer)
      const unit = Number(sql(`select coalesce(
        (select price_cents from public.dealer_prices where dealer_id = '${ids.dealer}' and carrier_id = c.id), c.default_price_cents)
        from public.carriers c where slug = 't-mobile'`))

      await fillOrderForm(page, "T-Mobile", 3)
      await expect(page.getByText("Illinois")).toBeVisible()
      const submit = page.getByRole("button", { name: /^Place order for/ })
      await expect(submit).toBeEnabled()

      // Send the same form twice before the first answer lands: one order, one payment.
      const requestId = await page.locator("input[name=request_id]").inputValue()
      let sent: Request | undefined
      page.on("request", (r) => {
        if (r.method() === "POST" && new URL(r.url()).pathname === "/portal/new") sent ??= r
      })
      await page.evaluate(() => {
        const form = document.querySelector<HTMLInputElement>("input[name=request_id]")!.form!
        form.requestSubmit()
        form.requestSubmit()
      })
      await page.waitForURL(/\/portal\/orders\/\d+\?placed=1$/)
      const number = Number(new URL(page.url()).pathname.split("/").pop())
      // And a resent request (a retry after a dropped connection) finds the same order.
      expect(sent, "the order form posted to the server").toBeDefined()
      const headers = Object.fromEntries(
        Object.entries(sent!.headers()).filter(([k]) => k === "next-action" || k === "content-type" || k === "accept" || k.startsWith("next-router"))
      )
      const replay = await page.request.post("/portal/new", { headers, data: sent!.postDataBuffer()!, maxRedirects: 0 })
      expect(replay.headers()["x-action-redirect"], "the resent request returns the same order").toContain(`/portal/orders/${number}?placed=1`)

      expect(sql(`select count(*) from public.orders where request_id = '${requestId}'`)).toBe("1")
      expect(sql(`select count(*) from public.wallet_ledger l join public.orders o on o.id = l.order_id
                  where o.number = ${number} and l.kind = 'order_payment'`)).toBe("1")
      expect(balance(ids.dealer)).toBe(before - unit * 3)

      await expect(page.getByText(/^Order placed\./)).toBeVisible()
      await expect(page.getByText("Waiting for this number.")).toHaveCount(3)

      // Staff fill two lines; they appear here without a reload.
      const lines = makeLines(2)
      fillAsService(number, lines)
      for (const line of lines) await expect(page.getByRole("cell", { name: formatPhone(line.phone) })).toBeVisible()
      await expect(page.getByText("Waiting for this number.")).toHaveCount(1)

      // Copy and export controls.
      await expect(page.getByRole("button", { name: "Copy all" })).toBeVisible()
      await expect(page.getByRole("button", { name: "Copy phone numbers" })).toBeVisible()
      await expect(page.getByRole("button", { name: "Copy line 1" })).toBeVisible()
      const csv = page.getByRole("link", { name: "CSV" })
      await expect(page.getByRole("link", { name: "Excel" })).toHaveAttribute("href", `/api/export/${number}?format=xlsx`)
      await expect(csv).toHaveAttribute("href", `/api/export/${number}?format=csv`)
      const res = await page.request.get(`/api/export/${number}?format=csv`)
      expect(res.status()).toBe(200)
      expect(await res.text()).toContain(lines[0]!.phone)
    })
  })

  test.describe("without enough balance", () => {
    test.use({ storageState: "tests/e2e/.auth/dealer2.json" })

    test("the order is not placed and WhatsApp is offered", async ({ page }) => {
      const ordersBefore = sql(`select count(*) from public.orders where dealer_id = '${ids.dealer2}'`)
      await fillOrderForm(page, "T-Mobile", 2)

      await expect(page.getByText(/Your balance is \$[\d.,]+ short for this order/)).toBeVisible()
      const whatsapp = page.getByRole("link", { name: "Chat on WhatsApp" })
      await expect(whatsapp).toHaveAttribute("href", /wa\.me/)
      await expect(page.getByRole("button", { name: /^Place order/ })).toHaveCount(0)

      // Even a forced submit is refused by the database and nothing is charged.
      await page.evaluate(() => document.querySelector<HTMLInputElement>("input[name=request_id]")!.form!.requestSubmit())
      await expect(page.getByText("Your balance is not enough for this order. Contact us to add funds.")).toBeVisible()
      await expect(page).toHaveURL(/\/portal\/new/)
      expect(sql(`select count(*) from public.orders where dealer_id = '${ids.dealer2}'`)).toBe(ordersBefore)
      expect(balance(ids.dealer2)).toBe(0)
    })
  })
})
