import fs from "node:fs"
import path from "node:path"
import { expect, test, type Page } from "@playwright/test"

import { AUTH_DIR, balance, emptyWallet, ids, pageAs, sql } from "./helpers"

/** Flows added by the 25 Dec 2026 functional QA run that the other specs did not cover. */

const cronSecret = () => {
  const file = path.join(AUTH_DIR, "..", "..", "..", ".env.local")
  const line = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("CRON_SECRET=")) : undefined
  return (line?.slice("CRON_SECRET=".length) ?? process.env.CRON_SECRET ?? "").trim().replace(/^["']|["']$/g, "")
}

async function readyOrder(page: Page) {
  await page.goto("/portal/new")
  await page.getByRole("radio", { name: /^T-Mobile,/ }).check({ force: true })
  await page.getByLabel("Zip code").fill("60614")
  await page.getByLabel("Area code").fill("312")
  await page.getByLabel("Quantity").fill("1")
  return page.getByRole("button", { name: /^Place order/ }).last()
}

test.describe("qa flows", () => {
  test("two tabs racing for a balance that covers one order place exactly one", async ({ browser }) => {
    const unit = Number(sql(`select coalesce(
      (select price_cents from public.dealer_prices where dealer_id = '${ids.dealer2}' and carrier_id = c.id), c.default_price_cents)
      from public.carriers c where slug = 't-mobile'`))
    emptyWallet(ids.dealer2)
    sql(`insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by)
         values ('${ids.dealer2}', 'funds_added', ${unit}, 'E2E race', 'Test data', '${ids.owner}')`)
    const before = Number(sql(`select count(*) from public.orders where dealer_id = '${ids.dealer2}'`))
    try {
      const { context, page: one } = await pageAs(browser, "dealer2")
      const two = await context.newPage()
      const [a, b] = [await readyOrder(one), await readyOrder(two)]
      await Promise.all([a.click(), b.click()])
      await expect.poll(() => Number(sql(`select count(*) from public.orders where dealer_id = '${ids.dealer2}'`)), { timeout: 15_000 }).toBe(before + 1)
      await one.waitForTimeout(1500)
      expect(Number(sql(`select count(*) from public.orders where dealer_id = '${ids.dealer2}'`))).toBe(before + 1)
      expect(balance(ids.dealer2)).toBe(0)
      await context.close()
    } finally {
      emptyWallet(ids.dealer2)
    }
  })

  test("the supplier timeout job needs the cron secret", async ({ request }) => {
    expect((await request.get("/api/cron/supplier-timeouts")).status()).toBe(401)
    expect((await request.get("/api/cron/supplier-timeouts", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401)
    const secret = cronSecret()
    test.skip(!secret, "CRON_SECRET is not set in .env.local")
    const ok = await request.get("/api/cron/supplier-timeouts", { headers: { authorization: `Bearer ${secret}` } })
    expect(ok.status()).toBe(200)
    expect(await ok.json()).toHaveProperty("moved")
  })

  test("an agent opening owner pages ends on the queue", async ({ browser }) => {
    const { context, page } = await pageAs(browser, "agent")
    for (const url of ["/admin", "/admin/dealers", "/admin/settings", "/admin/carriers", "/admin/orders", "/admin/requests", "/admin/agents", "/portal"]) {
      await page.goto(url)
      await expect(page, `${url} sends the agent to the queue`).toHaveURL(/\/admin\/queue$/)
    }
    expect((await page.request.get("/api/export/orders?format=csv")).status()).toBe(403)
    await context.close()
  })
})
