import { cn } from "@/lib/utils"

/** One cell of a facts grid (`<dl>` with `gap-px bg-border`). Values are mono unless `sans`; `live` marks waiting work. */
export function Stat({ label, value, sub, sans, tone }: { label: string; value: string; sub?: string; sans?: boolean; tone?: "live" }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("font-semibold", !sans && "num", tone === "live" && "text-live-ink")}>{value}</dd>
      {sub && <dd className="text-xs text-muted-foreground">{sub}</dd>}
    </div>
  )
}
