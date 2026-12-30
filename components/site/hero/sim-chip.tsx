import { cn } from "@/lib/utils"

/** The metal contact of a SIM card. Decoration only. */
export function SimChip({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("hh-contact block shrink-0", className)}>
      <svg viewBox="0 0 80 64" className="size-full" fill="none" stroke="currentColor" strokeWidth="1.5" focusable="false">
        <path d="M0 21h26M0 43h26M54 21h26M54 43h26M26 0v64M54 0v64M26 32h-26M54 32h26" />
        <rect x="26" y="14" width="28" height="36" rx="8" />
      </svg>
    </span>
  )
}
