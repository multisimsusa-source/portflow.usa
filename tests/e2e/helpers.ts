import { execFileSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { expect, type Browser, type Page } from "@playwright/test"

export const PASSWORD = "portflow-local-1"
export const AUTH_DIR = fileURLToPath(new URL(".auth", import.meta.url))
export const SECRET_FILE = path.join(AUTH_DIR, "owner-totp-secret.txt")
const LAST_STEP_FILE = path.join(AUTH_DIR, "owner-totp-last-step.txt")

export const ids = {
  owner: "00000000-0000-4000-a000-000000000001",
  agent: "00000000-0000-4000-a000-000000000002",
  dealer: "00000000-0000-4000-a000-000000000003",
  dealer2: "00000000-0000-4000-a000-000000000004",
} as const

export type Role = "owner" | "agent" | "dealer" | "dealer2"
export const emails: Record<Role, string> = {
  owner: "owner@portflow.test",
  agent: "agent@portflow.test",
  dealer: "dealer@portflow.test",
  dealer2: "dealer2@portflow.test",
}
export const statePath = (role: Role) => path.join(AUTH_DIR, `${role}.json`)

// Database -----------------------------------------------------------------------------------

/** Runs SQL as postgres in the local Supabase container; returns the last non-empty output line. */
export function sql(query: string): string {
  const out = execFileSync(
    "docker",
    ["exec", "-i", "supabase_db_portflow", "psql", "-U", "postgres", "-At", "-q", "-v", "ON_ERROR_STOP=1"],
    { input: query, encoding: "utf8" }
  )
  const lines = out.split("\n").filter((l) => l.trim() !== "")
  return lines.at(-1) ?? ""
}

const quote = (value: string) => `'${value.replace(/'/g, "''")}'`

/** Runs a statement with a Supabase JWT identity, the way PostgREST does. */
export function sqlAs(claims: Record<string, string>, query: string): string {
  return sql(`begin;
select set_config('request.jwt.claims', ${quote(JSON.stringify(claims))}, true);
${query};
commit;`)
}

/** A dealer's balance: the sum of the ledger, as dealer_balance() computes it. */
export const balance = (dealerId: string) =>
  Number(
    sql(`select coalesce(sum(case when kind in ('funds_added', 'refund') then amount_cents else -amount_cents end), 0)
         from public.wallet_ledger where dealer_id = '${dealerId}'`)
  )

export const carrierId = (slug: string) => sql(`select id from public.carriers where slug = ${quote(slug)}`)

/** Places an order as a dealer through place_order(); returns its number. */
export function placeOrderAs(dealerId: string, slug: string, quantity: number, areaCode = "312"): number {
  const row = sqlAs(
    { sub: dealerId, role: "authenticated" },
    `select order_number from public.place_order(gen_random_uuid(), '${carrierId(slug)}', '60614', '${areaCode}', ${quantity})`
  )
  return Number(row)
}

/** Fills waiting lines as the service role (what a supplier answer does). */
export function fillAsService(orderNumber: number, lines: FillLine[]) {
  return sqlAs(
    { role: "service_role" },
    `select status from public.fill_lines((select id from public.orders where number = ${orderNumber}), ${quote(JSON.stringify(lines))}::jsonb)`
  )
}

/** Tops up a seed dealer so order tests never run dry; the ledger is append-only, so this adds a row. */
export function ensureBalance(dealerId: string, minCents: number) {
  const now = balance(dealerId)
  if (now >= minCents) return
  sql(`insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by)
       values ('${dealerId}', 'funds_added', ${minCents * 2 - now}, 'E2E top-up', 'Test data', '${ids.owner}')`)
}

/** Brings a dealer's balance to zero with a funds_removed row. */
export function emptyWallet(dealerId: string) {
  const now = balance(dealerId)
  if (now > 0)
    sql(`insert into public.wallet_ledger (dealer_id, kind, amount_cents, reference, note, created_by)
         values ('${dealerId}', 'funds_removed', ${now}, 'E2E', 'Test data: empty wallet', '${ids.owner}')`)
}

// Numbers --------------------------------------------------------------------------------------

export type FillLine = { phone: string; account_number: string; pin: string }

const digit = (min = 0) => String(min + crypto.randomInt(10 - min))
/** A random valid US number that has not been delivered before. */
export function uniquePhone(): string {
  for (;;) {
    const p = digit(2) + digit() + digit() + digit(2) + Array.from({ length: 6 }, () => digit()).join("")
    if (sql(`select count(*) from public.order_lines where phone = '${p}'`) === "0") return p
  }
}
export const makeLines = (n: number): FillLine[] =>
  Array.from({ length: n }, (_, i) => ({ phone: uniquePhone(), account_number: `E2E${Date.now() % 100000}${i}`, pin: String(1000 + crypto.randomInt(9000)) }))

export const formatPhone = (p: string) => `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}`
export const tsv = (lines: FillLine[]) => lines.map((l) => [l.phone, l.account_number, l.pin].join("\t")).join("\n")

// Two-step codes -------------------------------------------------------------------------------

function base32(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
  let bits = ""
  for (const c of secret.replace(/=+$/, "").toUpperCase()) bits += alphabet.indexOf(c).toString(2).padStart(5, "0")
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)))
}

export function totp(secret: string, step = Math.floor(Date.now() / 30_000)) {
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(step))
  const h = crypto.createHmac("sha1", base32(secret)).update(counter).digest()
  const o = h[19]! & 15
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0")
}

/**
 * A code from a 30-second window no earlier sign-in used, so a code is never replayed.
 * Waits for the next window when needed (and when the current one is about to end).
 */
export async function freshTotp(): Promise<string> {
  const secret = fs.readFileSync(SECRET_FILE, "utf8").trim()
  const last = fs.existsSync(LAST_STEP_FILE) ? Number(fs.readFileSync(LAST_STEP_FILE, "utf8")) : 0
  for (;;) {
    const now = Date.now()
    const step = Math.floor(now / 30_000)
    const left = 30_000 - (now % 30_000)
    if (step > last && left > 3_000) {
      fs.writeFileSync(LAST_STEP_FILE, String(step))
      return totp(secret, step)
    }
    await new Promise((r) => setTimeout(r, left + 250))
  }
}

// Browser --------------------------------------------------------------------------------------

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login")
  await page.getByLabel("Email", { exact: true }).fill(email)
  await page.getByLabel("Password", { exact: true }).fill(password)
  await page.getByRole("button", { name: "Sign in" }).click()
}

export async function enterCode(page: Page, code: string) {
  await page.getByLabel("Code from your authenticator app").fill(code)
}

/** A page signed in as a role from the saved state. */
export async function pageAs(browser: Browser, role: Role) {
  const context = await browser.newContext({ storageState: statePath(role) })
  const page = await context.newPage()
  return { context, page }
}

/** Console errors and uncaught exceptions, minus dev-only noise. */
export function watchErrors(page: Page) {
  const errors: string[] = []
  page.on("console", (m) => {
    if (m.type() !== "error") return
    const text = m.text()
    if (/Download the React DevTools|\[HMR\]|\[Fast Refresh\]/.test(text)) return
    errors.push(text)
  })
  page.on("pageerror", (e) => errors.push(e.message))
  return errors
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }))
  expect(scroll, `page is ${scroll - client}px wider than the screen`).toBeLessThanOrEqual(client)
}

export const run = Date.now().toString(36)

// Realtime -------------------------------------------------------------------------------------

/** Reads a key from .env.local (the dev server's environment); Playwright does not load it. */
function localEnv(key: string): string | undefined {
  const file = path.join(path.dirname(AUTH_DIR), "..", "..", ".env.local")
  if (!fs.existsSync(file)) return process.env[key]
  const line = fs.readFileSync(file, "utf8").split("\n").find((l) => l.startsWith(`${key}=`))
  return line?.slice(key.length + 1).trim().replace(/^["']|["']$/g, "") ?? process.env[key]
}

/**
 * Waits until Realtime accepts a postgres_changes subscription as a signed-in dealer. Right after
 * `supabase db reset` the Realtime service restarts and the first live-update test would
 * otherwise subscribe before it is ready.
 */
export async function waitForRealtime(timeoutMs = 90_000) {
  const url = localEnv("NEXT_PUBLIC_SUPABASE_URL")
  const anon = localEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
  if (!url || !anon) return
  const { createClient } = await import("@supabase/supabase-js")
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } })
    try {
      const { data } = await client.auth.signInWithPassword({ email: emails.dealer, password: PASSWORD })
      if (data.session) await client.realtime.setAuth(data.session.access_token)
      const status = await new Promise<string>((resolve) => {
        const timer = setTimeout(() => resolve("TIMED_OUT"), 10_000)
        client
          .channel(`e2e-ready-${Date.now()}`)
          .on("postgres_changes", { event: "*", schema: "public", table: "order_lines" }, () => {})
          .subscribe((s) => {
            if (s === "SUBSCRIBED" || s === "CHANNEL_ERROR" || s === "TIMED_OUT") {
              clearTimeout(timer)
              resolve(s)
            }
          })
      })
      if (status === "SUBSCRIBED") return
    } catch {
      // Realtime or Auth still starting: try again.
    } finally {
      await client.removeAllChannels()
    }
    await new Promise((r) => setTimeout(r, 2_000))
  }
  throw new Error("Realtime did not accept a subscription in time")
}
