/** Display formatting shared by server and client. Dates show in US Eastern time. */

export const TIME_ZONE = "America/New_York"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

export const money = (cents: number) => usd.format(cents / 100)

/** "12.50" for inputs; accepts cents. */
export const centsToInput = (cents: number) => (cents / 100).toFixed(2)

/** Dollars typed by a person ("12", "12.5", "$1,200.00") to cents, or null when not a valid amount. */
export function parseDollars(value: string): number | null {
  const clean = value.replace(/[$,\s]/g, "")
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null
  return Math.round(Number(clean) * 100)
}

/** (212) 555-0147 for a 10-digit US number; anything else is returned as typed. */
export function phone(value: string) {
  const d = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value
}

const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, month: "short", day: "numeric", year: "numeric" })
const dateTimeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
})

export const date = (iso: string) => dateFmt.format(new Date(iso))
export const dateTime = (iso: string) => dateTimeFmt.format(new Date(iso))

/** A calendar date stored as YYYY-MM-DD (valid until), shown without shifting the day. */
export const calendarDate = (ymd: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${ymd}T00:00:00Z`)
  )

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`

/** Order numbers read as PF-1042. */
export const orderRef = (n: number) => `PF-${n}`

/**
 * An order number from a URL segment, as people paste it: "1013", "PF-1013", "pf1013".
 * `isCanonical` is false when it should redirect to the plain number. Null when it isn't one.
 */
export function parseOrderRef(segment: string): { number: number; isCanonical: boolean } | null {
  let value = segment
  try {
    value = decodeURIComponent(segment)
  } catch {}
  const match = /^\s*(?:pf[-\s]?)?(\d{1,12})\s*$/i.exec(value)
  if (!match) return null
  const number = Number(match[1])
  return { number, isCanonical: segment === String(number) }
}

/** The tab title for an order page: "Order PF-1013", or "Order not found" for a bad address. */
export const orderTitle = (segment: string, verb = "Order") => {
  const parsed = parseOrderRef(segment)
  return parsed ? `${verb} ${orderRef(parsed.number)}` : "Order not found"
}

const wallClock = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
})

/** How far the business time zone is ahead of UTC at an instant, in ms (negative in the US). */
function zoneOffset(ms: number) {
  const p = Object.fromEntries(wallClock.formatToParts(new Date(ms)).map((x) => [x.type, Number(x.value)]))
  return Date.UTC(p.year!, p.month! - 1, p.day!, p.hour!, p.minute!, p.second!) - Math.floor(ms / 1000) * 1000
}

/**
 * The instant a calendar day (YYYY-MM-DD) starts in the business time zone, as an ISO string.
 * The offset is read at that midnight, not at noon or now, so days when the clocks change
 * start at the right hour.
 */
export function startOfDay(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number)
  const utcMidnight = Date.UTC(y!, m! - 1, d!)
  let at = utcMidnight - zoneOffset(utcMidnight)
  at = utcMidnight - zoneOffset(at)
  return new Date(at).toISOString()
}

/** The current time in ms; for a Server Component to stamp its render (see components/patterns/elapsed.tsx). */
export const renderedAt = () => Date.now()

/** The calendar day after YYYY-MM-DD. */
export const nextDay = (ymd: string) => new Date(Date.parse(`${ymd}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
