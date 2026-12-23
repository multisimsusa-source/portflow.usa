import { Badge } from "@astryxdesign/core/Badge"

type Tone = "live" | "success" | "danger" | "neutral" | "brand"

// Tangerine ("live", Astryx orange) means waiting / processing / arriving and nothing else.
const variants = { live: "orange", success: "success", danger: "error", neutral: "neutral", brand: "info" } as const

/** A state named in words; colour only supports the word. */
export function StatusTag({ tone, children }: { tone: Tone; children: string }) {
  return <Badge variant={variants[tone]} label={children} />
}

export const orderStatus = {
  processing: { label: "Processing", tone: "live" },
  completed: { label: "Completed", tone: "success" },
  partly_completed: { label: "Partly completed", tone: "brand" },
  refunded: { label: "Refunded", tone: "danger" },
} as const satisfies Record<string, { label: string; tone: Tone }>

export const lineStatus = {
  waiting: { label: "Waiting", tone: "live" },
  delivered: { label: "Delivered", tone: "success" },
  refunded: { label: "Refunded", tone: "danger" },
} as const satisfies Record<string, { label: string; tone: Tone }>

export function OrderStatusTag({ status }: { status: keyof typeof orderStatus }) {
  const s = orderStatus[status]
  return <StatusTag tone={s.tone}>{s.label}</StatusTag>
}

export function LineStatusTag({ status }: { status: keyof typeof lineStatus }) {
  const s = lineStatus[status]
  return <StatusTag tone={s.tone}>{s.label}</StatusTag>
}

/** Accounts (dealers, agents) and carriers: one pair of words everywhere, matching Activate / Deactivate. */
export function ActiveTag({ isActive }: { isActive: boolean }) {
  return isActive ? <StatusTag tone="success">Active</StatusTag> : <StatusTag tone="neutral">Inactive</StatusTag>
}
