/**
 * Lines an agent pastes or uploads to fill an order: one per row, phone number, account
 * number and PIN, separated by tabs (spreadsheet copy), commas, semicolons or spaces.
 */

export type FillLine = { phone: string; account_number: string; pin: string }

export type LineProblem = { row: number; text: string }

export type ParsedPaste = { lines: FillLine[]; problems: LineProblem[] }

const HEADER = /phone|number|account|pin/i
const CODE = /^[A-Za-z0-9-]+$/

/** Ten digits for a US number written any common way, or null. */
export function normalizePhone(value: string): string | null {
  if (/[^\d\s()+.-]/.test(value)) return null
  const digits = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? digits : null
}

function splitRow(row: string): string[] {
  const byDelimiter = row.split(/\t|,|;|\s{2,}/).map((p) => p.trim()).filter(Boolean)
  if (byDelimiter.length >= 3) return byDelimiter
  // Single spaces: the phone may itself contain spaces, so take the last two parts as account and PIN.
  const parts = row.trim().split(/\s+/)
  if (parts.length < 3) return byDelimiter
  return [parts.slice(0, -2).join(" "), parts.at(-2)!, parts.at(-1)!]
}

export function parsePaste(text: string): ParsedPaste {
  const lines: FillLine[] = []
  const problems: LineProblem[] = []
  const seen = new Set<string>()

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
    if (!CODE.test(account) || account.length > 40) return void problems.push({ row, text: "account number looks wrong" })
    if (!CODE.test(pin) || pin.length > 20) return void problems.push({ row, text: "PIN looks wrong" })
    if (seen.has(phone)) return void problems.push({ row, text: "repeats a number already in this paste" })

    seen.add(phone)
    lines.push({ phone, account_number: account, pin })
  })

  return { lines, problems }
}

/** Rows as tab-separated text, the format the fill box reads (used for uploaded spreadsheets). */
export const rowsToPaste = (rows: unknown[][]) =>
  rows
    .map((cells) => cells.slice(0, 3).map((c) => String(c ?? "").trim()).join("\t"))
    .filter((r) => r.replace(/\t/g, "").length > 0)
    .join("\n")
