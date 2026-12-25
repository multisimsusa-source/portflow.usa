"use client"

import { Badge } from "@astryxdesign/core/Badge"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * Order status filters as link tabs (the view lives in the URL), each with how many orders it
 * holds under the other filters. Processing counts in tangerine: those orders are still
 * waiting for numbers.
 */
export function StatusTabs({
  value,
  tabs,
  isZeroShown = false,
}: {
  value: string
  isZeroShown?: boolean
  tabs: { value: string; label: string; href: string; count: number }[]
}) {
  return (
    // On phones the strip runs to the screen's edge, so tabs that don't fit run off it under
    // Astryx's edge fade (a strip you can scroll), not cut off mid-word inside the margin.
    // The selected tab is always scrolled into view.
    <VStack className="min-w-0 max-sm:-mr-4">
      <TabList
        value={value}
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
            endContent={
              t.count > 0 || isZeroShown ? (
                <Text type="inherit" className="num">
                  <Badge
                    variant={t.value === "processing" ? "orange" : "neutral"}
                    label={String(t.count)}
                  />
                </Text>
              ) : undefined
            }
          />
        ))}
      </TabList>
    </VStack>
  )
}
