/** Delivered lines as rows, shared by copy (browser) and export (server). Phones stay as 10 digits so they paste into carrier forms. */

export type ExportLine = { position: number; phone: string | null; account_number: string | null; pin: string | null; valid_until: string | null; status: string }

export const LINE_HEADER = ["Phone number", "Account number", "PIN", "Valid until"] as const

export const deliveredRows = (lines: ExportLine[]) =>
  lines.filter((l) => l.status === "delivered" && l.phone).map((l) => [l.phone!, l.account_number ?? "", l.pin ?? "", l.valid_until ?? ""])

export const toTsv = (rows: string[][]) => rows.map((r) => r.join("\t")).join("\n")

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
export const toCsv = (rows: string[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n")
