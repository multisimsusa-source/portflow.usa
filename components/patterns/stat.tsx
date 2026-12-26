import NextLink from "next/link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ValueChange } from "@/components/patterns/value-change"
import { cn } from "@/lib/utils"

/**
 * A row of figures: one bordered strip, cells split by hairlines. Every console screen that
 * leads with numbers (portal home, order detail, overview, fill screen) uses this, so a figure
 * always looks the same. Words that are not figures go in FactList, not here.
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
        "grid gap-px overflow-hidden rounded-lg border bg-border",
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
 * One figure in a StatGrid: label, the number (mono, 24px), an optional line under it. A value
 * that is an element (Elapsed) sets its own faces.
 * `of` shows progress ("3 of 8"); `tone="live"` marks work still waiting (tangerine, nothing else);
 * `href` makes the whole cell a link. A number that changes while the page is open (a refresh
 * after a line is delivered) nudges in from the side it came from (ValueChange).
 */
export function Stat({
  label,
  value,
  of,
  sub,
  tone,
  href,
}: {
  label: string
  value: React.ReactNode
  /** The whole, for progress: renders "value of N". */
  of?: number
  sub?: React.ReactNode
  tone?: "live" | "danger"
  href?: string
}) {
  const body = (
    <>
      <dt>
        <Text type="supporting">{label}</Text>
      </dt>
      <dd className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
        <Text
          size="2xl"
          weight="semibold"
          color={tone ? "inherit" : "primary"}
          className={cn(
            // One step down on phones, where a figure has half the width; a long one (an elapsed
            // time) wraps between its units rather than running past the cell.
            "leading-tight max-sm:text-2xl",
            (typeof value === "string" || typeof value === "number") && "num",
            tone === "live" && "text-live-ink",
            tone === "danger" && "text-danger-ink"
          )}
        >
          {typeof value === "number" ? <ValueChange value={value}>{value}</ValueChange> : value}
        </Text>
        {of !== undefined && (
          <Text color="secondary" size="sm">
            of{" "}
            <Text type="inherit" className="num">
              {of}
            </Text>
          </Text>
        )}
      </dd>
      {sub && (
        <dd>
          <Text type="supporting" display="block">
            {sub}
          </Text>
        </dd>
      )}
    </>
  )
  const cell = "flex min-w-0 flex-col gap-1 bg-card px-4 py-3.5"
  return href ? (
    <NextLink
      href={href}
      className={cn(
        cell,
        "transition-colors hover:bg-canvas focus-visible:bg-canvas"
      )}
    >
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
