/**
 * Lines an agent pastes or uploads to fill an order: one per row, phone number, account
 * number and PIN, separated by tabs (spreadsheet copy), commas, semicolons or spaces.
 * The same rules run in the browser (every bad row shown before saving) and in the Server
 * Action; `fill_lines` checks PINs and counts once more in the database.
 */

export type FillLine = { phone: string; account_number: string; pin: string }

export type LineProblem = { row: number; text: string }

export type ParsedPaste = {
  lines: FillLine[]
  problems: LineProblem[]
  /** More good lines than the order is still waiting for (only when `waiting` is given). */
  overBy: number
}

export type PasteRules = {
  /** The carrier's shortest and longest PIN, in digits. Defaults to the database backstop, 1 to 20. */
  pinMin?: number
  pinMax?: number
  /** Lines the order is still waiting for. */
  waiting?: number
}

const HEADER = /phone|number|account|pin/i
const ACCOUNT = /^[A-Za-z0-9-]{1,40}$/

/** Ten digits for a US number written any common way, or null. */
export function normalizePhone(value: string): string | null {
  if (/[^\d\s()+.-]/.test(value)) return null
  const digits = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? digits : null
}

/** Why a PIN breaks the carrier's format, or null when it is fine. */
export function pinProblem(pin: string, min = 1, max = 20): string | null {
  if (!/^\d+$/.test(pin)) return "PIN must be digits only"
  if (pin.length < min || pin.length > max) {
    const want = min === max ? `${min}` : `${min} to ${max}`
    return `PIN has ${pin.length} ${pin.length === 1 ? "digit" : "digits"}, this carrier uses ${want}`
  }
  return null
}

function splitRow(row: string): string[] {
  const byDelimiter = row.split(/\t|,|;|\s{2,}/).map((p) => p.trim()).filter(Boolean)
  if (byDelimiter.length >= 3) return byDelimiter
  // Single spaces: the phone may itself contain spaces, so take the last two parts as account and PIN.
  const parts = row.trim().split(/\s+/)
  if (parts.length < 3) return byDelimiter
  return [parts.slice(0, -2).join(" "), parts.at(-2)!, parts.at(-1)!]
}

export function parsePaste(text: string, rules: PasteRules = {}): ParsedPaste {
  const { pinMin = 1, pinMax = 20, waiting } = rules
  const lines: FillLine[] = []
  const problems: LineProblem[] = []
  const seen = new Map<string, number>()

  text.split(/\r?\n/).forEach((raw, index) => {
    const row = index + 1
    if (!raw.trim()) return
    const fields = splitRow(raw)
    if (index === 0 && fields.length && !normalizePhone(fields[0]) && HEADER.test(raw)) return

    if (fields.length !== 3) {
      problems.push({ row, text: "needs three values: phone number, account number, PIN" })
      return
    }
    const [phoneText, account, pin] = fields
    const phone = normalizePhone(phoneText)
    if (!phone) return void problems.push({ row, text: `"${phoneText}" is not a 10-digit US number` })
    if (!ACCOUNT.test(account)) return void problems.push({ row, text: "account number should be letters, digits or dashes, up to 40" })
    const badPin = pinProblem(pin, pinMin, pinMax)
    if (badPin) return void problems.push({ row, text: badPin })
    const first = seen.get(phone)
    if (first) return void problems.push({ row, text: `repeats the number on line ${first}` })

    seen.set(phone, row)
    lines.push({ phone, account_number: account, pin })
  })

  const overBy = waiting === undefined ? 0 : Math.max(0, lines.length - waiting)
  return { lines, problems, overBy }
}

/** Rows as tab-separated text, the format the fill box reads (used for uploaded spreadsheets). */
export const rowsToPaste = (rows: unknown[][]) =>
  rows
    .map((cells) => cells.slice(0, 3).map((c) => String(c ?? "").trim()).join("\t"))
    .filter((r) => r.replace(/\t/g, "").length > 0)
    .join("\n")
