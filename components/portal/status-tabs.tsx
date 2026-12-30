"use client"

import { Tab, TabList } from "@astryxdesign/core/TabList"
import { VStack } from "@astryxdesign/core/VStack"

import { Count } from "@/components/patterns/count"
import { usePressed } from "@/components/patterns/use-pressed"

/**
 * Order status filters as link tabs (the view lives in the URL), each with how many orders it
 * holds under the other filters. Processing counts in tangerine: those orders are still
 * waiting for numbers. The count leads, set large over its word (portal.css), so the strip
 * doubles as the dealer's scoreboard.
 */
export function StatusTabs({
  value,
  tabs,
}: {
  value: string
  tabs: { value: string; label: string; href: string; count: number }[]
}) {
  const [current, press] = usePressed(value)
  return (
    // On phones the strip runs to the screen's edge, so tabs that don't fit run off it under
    // Astryx's edge fade (a strip you can scroll), not cut off mid-word inside the margin.
    // The selected tab is always scrolled into view.
    <VStack className="portal-status min-w-0 max-sm:-mr-4">
      <TabList
        value={current}
        onChange={() => {}}
        hasDivider
        aria-label="Filter by status"
      >
        {tabs.map((t) => (
          <Tab
            key={t.value}
            value={t.value}
            label={t.label}
            href={t.href}
            onClick={(e) => press(e, t.value)}
            endContent={
              // A status that matches nothing says 0, so every tile keeps its shape.
              <Count value={t.count} tone={t.value === "processing" && t.count > 0 ? "live" : "muted"} />
            }
          />
        ))}
      </TabList>
    </VStack>
  )
}
