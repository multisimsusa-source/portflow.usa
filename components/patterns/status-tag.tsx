import { cn } from "@/lib/utils"

type Tone = "live" | "success" | "danger" | "neutral" | "brand"

const tones: Record<Tone, string> = {
  live: "bg-live-soft text-live-ink",
  success: "bg-success-soft text-success-ink",
  danger: "bg-danger-soft text-danger-ink",
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-brand-soft text-brand-ink",
}

const marks: Record<Tone, string> = {
  live: "bg-live",
  success: "bg-success",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground",
  brand: "bg-primary",
}

/** A state named in words; colour only supports the word. */
export function StatusTag({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", marks[tone])} />
      {children}
    </span>
  )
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
