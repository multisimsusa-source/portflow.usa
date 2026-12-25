import { cn } from "@/lib/utils"

/**
 * A step's numeral on a small navy tile with the logo's 45 degree cut, the same shape as the
 * bars of the PF mark. Every numbered sequence on the website uses it; numbers stay plain 1, 2, 3.
 */
export function StepNumber({ n, size = "md", className }: { n: number; size?: "md" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "surface-navy step-tile cut-sm grid shrink-0 place-items-center rounded-sm font-semibold",
        size === "lg" ? "size-11 text-base md:size-12" : "size-9 text-sm",
        className,
      )}
    >
      {n}
    </span>
  )
}
