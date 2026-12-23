/** Delivered lines as rows, shared by copy (browser) and export (server). Phones stay as 10 digits so they paste into carrier forms. */

export type ExportLine = { position: number; phone: string | null; account_number: string | null; pin: string | null; valid_until: string | null; status: string }

export const LINE_HEADER = ["Phone number", "Account number", "PIN", "Valid until"] as const

export const deliveredRows = (lines: ExportLine[]) =>
  lines.filter((l) => l.status === "delivered" && l.phone).map((l) => [l.phone!, l.account_number ?? "", l.pin ?? "", l.valid_until ?? ""])

export const toTsv = (rows: string[][]) => rows.map((r) => r.join("\t")).join("\n")

// A cell starting with = + - @ (or a tab or carriage return) would run as a formula in a
// spreadsheet: a leading single quote keeps it plain text.
const csvCell = (raw: string) => {
  const v = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}
export const toCsv = (rows: string[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n")
