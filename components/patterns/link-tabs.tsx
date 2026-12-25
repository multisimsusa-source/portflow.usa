"use client"

import { Badge } from "@astryxdesign/core/Badge"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * Tabs that are links: the selected tab comes from the URL, so reload, back and
 * shared links keep the view. Renders a nav landmark marking the current tab.
 * A tab may carry a `count` (how many records it holds); `tone: "live"` counts in tangerine,
 * for tabs of work still waiting (Processing). A zero count shows nothing.
 */
export function LinkTabs({
  label,
  value,
  tabs,
  hasDivider,
}: {
  label: string
  value: string
  tabs: {
    value: string
    label: string
    href: string
    count?: number
    tone?: "live"
  }[]
  hasDivider?: boolean
}) {
  return (
    // On phones the strip runs to the screen's edge, so tabs that don't fit run off it under
    // Astryx's edge fade (a strip you can scroll), not cut off mid-word inside the margin.
    // The selected tab is always scrolled into view.
    <VStack className="min-w-0 max-sm:-mr-4">
      <TabList
        value={value}
        onChange={() => {}}
        hasDivider={hasDivider}
        aria-label={label}
      >
        {tabs.map((t) => (
          <Tab
            key={t.value}
            value={t.value}
            label={t.label}
            href={t.href}
            endContent={
              t.count ? (
                <Text type="inherit" className="num">
                  <Badge
                    variant={t.tone === "live" ? "orange" : "neutral"}
                    label={t.count.toLocaleString("en-US")}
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
