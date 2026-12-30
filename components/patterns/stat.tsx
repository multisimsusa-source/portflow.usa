import NextLink from "next/link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ValueChange } from "@/components/patterns/value-change"
import { cn } from "@/lib/utils"

/**
 * The figures a page leads with, as raised tiles that arrive one after another. Every portal and
 * console screen that shows numbers uses this, so a figure always looks the same. One tile may
 * lead (`isLead`, twice the size) and one may be `isWide`: together they break the row into a
 * bento. Words that are not figures go in FactList, not here.
 */
export function StatGrid({
  columns = 4,
  children,
}: {
  columns?: 2 | 3 | 4
  children: React.ReactNode
}) {
  return (
    <dl
      className={cn(
        "cascade grid grid-flow-dense gap-3 md:gap-4",
        // Two figures stack on phones so their lines stay readable; four sit two by two; of
        // three, the first takes the full width on phones and the other two share a row.
        columns === 2 ? "sm:grid-cols-2" : "grid-cols-2",
        columns === 3 && "sm:grid-cols-3 max-sm:[&>*:first-child]:col-span-2",
        columns === 4 && "lg:grid-cols-4"
      )}
    >
      {children}
    </dl>
  )
}

/**
 * One figure: its label, the number set large (Outfit, tabular), an optional line under it.
 * `of` shows progress ("3 of 8") with a bar of light. `tone="live"` marks work still waiting
 * (tangerine light, nothing else); `tone="brand"` lights the one tile a page is about (a balance).
 * `href` makes the whole tile a link. A number that changes while the page is open nudges in from
 * the side it came from (ValueChange).
 */
export function Stat({
  label,
  value,
  of,
  sub,
  tone,
  href,
  isLead = false,
  isWide = false,
  action,
}: {
  label: string
  value: React.ReactNode
  /** The whole, for progress: renders "value of N" and a bar. */
  of?: number
  sub?: React.ReactNode
  tone?: "live" | "danger" | "brand"
  href?: string
  /** The page's main figure: two tiles wide and two high. */
  isLead?: boolean
  isWide?: boolean
  /** A button under the figure (not with href: a link cannot hold a button). */
  action?: React.ReactNode
}) {
  const part = of && typeof value === "number" ? Math.min(1, value / of) : undefined
  // The figure is sized to its tile by how many characters it holds (.ops-fit), so a long
  // amount shrinks before it wraps. A node (a running wait) is measured as its usual length.
  const text = typeof value === "number" ? value.toLocaleString("en-US") : typeof value === "string" ? value : undefined
  const len = Math.max(isLead ? 2 : 4, (text?.length ?? 9) + (of !== undefined ? 3 : 0))
  const body = (
    <>
      <dt>
        <Text type={isLead ? "body" : "supporting"} weight="medium" color="secondary">
          {label}
        </Text>
      </dt>
      <dd className={cn("flex min-w-0 flex-wrap items-baseline gap-x-2 pt-2", isLead ? "mt-auto pt-6" : "mt-auto")}>
        <span
          className={cn(
            "figure ops-fit-figure",
            tone === "live" && "text-live-ink",
            tone === "danger" && "text-danger-ink"
          )}
          style={{ "--len": len, "--fit-max": isLead ? "8.5rem" : isWide ? "4.25rem" : "3rem" } as React.CSSProperties}
        >
          {typeof value === "number" ? <ValueChange value={value}>{value.toLocaleString("en-US")}</ValueChange> : value}
        </span>
        {of !== undefined && (
          <Text color="secondary">
            of{" "}
            <Text type="inherit" className="num">
              {of}
            </Text>
          </Text>
        )}
      </dd>
      {part !== undefined && (
        <dd aria-hidden className="meter mt-2" style={{ "--part": part } as React.CSSProperties}>
          <span />
        </dd>
      )}
      {sub && (
        <dd>
          <Text type="supporting" display="block">
            {sub}
          </Text>
        </dd>
      )}
      {action && <dd className="pt-3">{action}</dd>}
    </>
  )
  const cell = cn(
    "ops-stat ops-fit flex min-w-0 flex-col gap-1 text-foreground",
    tone === "brand" ? "surface-bright rounded-card" : "panel",
    tone === "live" && "panel-live",
    isLead ? "col-span-2 row-span-2 min-h-64 p-6 md:p-8" : "min-h-36 p-4 md:p-5",
    isWide && "col-span-2"
  )
  return href ? (
    <NextLink href={href} className={cn(cell, "panel-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
      {body}
    </NextLink>
  ) : (
    <VStack gap={1} className={cell}>
      {body}
    </VStack>
  )
}

/**
 * Plain facts about a record (carrier, valid for, supplied by): Astryx's MetadataList, label over
 * value, in as many columns as fit; the same part the dealer's Account details use. `isMono` for
 * values people compare or copy.
 */
export function FactList({
  facts,
}: {
  facts: { label: string; value: React.ReactNode; isMono?: boolean }[]
}) {
  return (
    <MetadataList columns="multi">
      {facts.map((f) => (
        <MetadataListItem key={f.label} label={f.label}>
          {/* Words wrap at any point only when they must (a long email); figures never split. */}
          <Text weight="medium" className={f.isMono ? "num whitespace-nowrap" : "wrap-anywhere"}>
            {f.value}
          </Text>
        </MetadataListItem>
      ))}
    </MetadataList>
  )
}
