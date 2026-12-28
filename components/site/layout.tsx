import { cn } from "@/lib/utils"

/*
 * The website's two layout frames. Astryx Grid has equal or auto-fit columns only, so the
 * asymmetric 12-column splits (text 6 + visual 6, title 4 + content 8) live here, once.
 */

/** The one content width: 72rem, 20px gutters on phones, 32px from 768px. */
export function Container({
  className,
  children,
  ...data
}: {
  className?: string
  children: React.ReactNode
  /** SiteMotion markers such as data-reveal or data-hero-item. */
  [key: `data-${string}`]: string | boolean | undefined
}) {
  return (
    <div {...data} className={cn("mx-auto w-full max-w-6xl px-5 md:px-8", className)}>
      {children}
    </div>
  )
}

/** A 12-column split from 1024px, one column below. Children place themselves with lg:col-span-*. */
export function Split({
  className,
  children,
  ...data
}: {
  className?: string
  children: React.ReactNode
  /** SiteMotion markers such as data-hero-item. */
  [key: `data-${string}`]: string | boolean | undefined
}) {
  return (
    <div
      {...data}
      className={cn(
        "grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16",
        className
      )}
    >
      {children}
    </div>
  )
}
