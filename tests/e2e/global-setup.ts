import fs from "node:fs"
import { chromium, expect, type FullConfig } from "@playwright/test"

import {
  AUTH_DIR,
  emails,
  emptyWallet,
  ensureBalance,
  enterCode,
  freshTotp,
  ids,
  SECRET_FILE,
  signIn,
  sql,
  statePath,
  type Role,
  waitForRealtime,
} from "./helpers"

/**
 * Puts the local database in a known state without a full reset, then signs each role in once
 * and saves the session for the tests:
 * - clears the login and form rate limits,
 * - restores the seed carriers (on/off) and removes test-made dealer prices,
 * - funds dealer@, empties dealer2@,
 * - removes the owner's two-step factor and enrols a new one through the verify screen,
 *   keeping its secret so tests can generate codes,
 * - waits for Realtime to accept a subscription (it restarts after a database reset).
 */
export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0]!.use.baseURL!
  fs.mkdirSync(AUTH_DIR, { recursive: true })

  sql(`delete from public.rate_limits;
update public.carriers set active = slug <> 'metro' where slug in ('t-mobile','verizon','att','boost-mobile','metro');
delete from public.dealer_prices where dealer_id = '${ids.dealer}' and carrier_id <> (select id from public.carriers where slug = 't-mobile');
delete from auth.mfa_factors where user_id = '${ids.owner}';`)
  ensureBalance(ids.dealer, 30_000)
  emptyWallet(ids.dealer2)
  fs.rmSync(SECRET_FILE, { force: true })
  await waitForRealtime()

  const browser = await chromium.launch()
  try {
    for (const role of ["dealer", "dealer2", "agent"] as Role[]) {
      const context = await browser.newContext({ baseURL })
      const page = await context.newPage()
      await signIn(page, emails[role])
      await page.waitForURL(role === "agent" ? "**/admin/queue" : "**/portal", { timeout: 60_000 })
      await context.storageState({ path: statePath(role) })
      await context.close()
    }

    // Owner: password, then a fresh two-step enrolment.
    const context = await browser.newContext({ baseURL })
    const page = await context.newPage()
    await signIn(page, emails.owner)
    await page.waitForURL("**/admin/verify", { timeout: 60_000 })
    const key = page.locator("code")
    await expect(key).toBeVisible({ timeout: 30_000 })
    // The key is shown in groups of four; the secret itself has no spaces.
    fs.writeFileSync(SECRET_FILE, (await key.textContent())!.replace(/\s+/g, ""))
    await enterCode(page, await freshTotp())
    await page.waitForURL(/\/admin$/, { timeout: 30_000 })
    await context.storageState({ path: statePath("owner") })
    await context.close()
  } finally {
    await browser.close()
  }
}
