import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ValueChange } from "@/components/patterns/value-change"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** How wide a figure sets, in digits: cents are drawn at half size, so they count half. */
const span = (text: string, isMoney: boolean) => (isMoney && /\.\d\d$/.test(text) ? text.length - 1.9 : text.length)

/**
 * A figure that fills the width it is given, whatever its length: $0.00 and $12,345.67 both run
 * to the edge of their tile, within `portal-fit-*` limits. Cents sit smaller, on the cap line.
 */
export function FitFigure({
  value,
  cents,
  size = "md",
  isStill = false,
  className,
}: {
  /** A count, or leave it out and give `cents` for money. */
  value?: number
  cents?: number
  size?: "md" | "lg" | "xl"
  /** For figures that follow typing: they never move. */
  isStill?: boolean
  className?: string
}) {
  const isMoney = cents !== undefined
  const text = isMoney ? money(cents) : (value ?? 0).toLocaleString("en-US")
  const cut = isMoney ? text.length - 3 : text.length
  const body = (
    <>
      {text.slice(0, cut)}
      {isMoney && <span className="portal-cents">{text.slice(cut)}</span>}
    </>
  )
  return (
    <span className={cn("portal-fit block min-w-0", className)}>
      <span
        className={cn("figure portal-fit-figure block whitespace-nowrap", `portal-fit-${size}`)}
        style={{ "--span": span(text, isMoney) } as React.CSSProperties}
      >
        {isStill ? body : <ValueChange value={cents ?? value ?? 0}>{body}</ValueChange>}
      </span>
    </span>
  )
}

/** One dot for every number still on its way, drawn from the real count; past the cap the figure says the rest. */
export function WaitingField({ count, cap = 120 }: { count: number; cap?: number }) {
  return (
    <span aria-hidden className="portal-dots">
      {Array.from({ length: Math.min(count, cap) }, (_, i) => (
        <span key={i} />
      ))}
    </span>
  )
}

/** A quiet term and its figure on one line, for the facts beside a big number. */
export function FactRow({
  label,
  value,
  sub,
  isLive = false,
}: {
  label: string
  value: React.ReactNode
  sub?: React.ReactNode
  isLive?: boolean
}) {
  return (
    <VStack className={cn("portal-fact", isLive && "portal-fact-live")}>
      <dt>
        <Text weight="medium" color="secondary">
          {label}
        </Text>
      </dt>
      <dd className={cn("figure portal-fact-figure", isLive && "text-live-ink")}>{value}</dd>
      {sub && (
        <dd className="portal-fact-sub">
          <Text type="supporting">{sub}</Text>
        </dd>
      )}
    </VStack>
  )
}
