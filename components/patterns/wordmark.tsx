import { cn } from "@/lib/utils"

/**
 * Provisional Portflow USA wordmark until the client's logo arrives: four map tiles and the
 * name set wide. Swap this one file for the real logo.
 */
export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <span aria-hidden className="grid size-5 grid-cols-2 gap-px overflow-hidden rounded-[3px]">
        <span className="bg-primary" />
        <span className="bg-map-2" />
        <span className="bg-map-4" />
        <span className="bg-map-3" />
      </span>
      <span className="type-title text-[1.0625rem] leading-none">
        Portflow
        {!compact && <span className="ml-1 font-mono text-[0.6875rem] font-semibold tracking-normal text-muted-foreground">USA</span>}
      </span>
    </span>
  )
}
