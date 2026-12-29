import { Text } from "@astryxdesign/core/Text"

import { ValueChange } from "@/components/patterns/value-change"

/**
 * A count riding on a nav row, a tab or a card title: a quiet mono figure, never a pill.
 * `live` counts in tangerine (work still waiting); `muted` for every other tally.
 * `children` adds words for screen readers only, such as " numbers waiting in 4 orders".
 */
export function Count({
  value,
  tone = "muted",
  children,
}: {
  value: number
  tone?: "live" | "muted"
  children?: React.ReactNode
}) {
  return (
    <Text
      type="inherit"
      weight="semibold"
      className={`num ${tone === "live" ? "text-live-ink" : "text-muted-foreground"}`}
    >
      <ValueChange value={value}>{value.toLocaleString("en-US")}</ValueChange>
      {children}
    </Text>
  )
}
