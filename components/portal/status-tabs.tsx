"use client"

import { Badge } from "@astryxdesign/core/Badge"
import { Tab, TabList } from "@astryxdesign/core/TabList"
import { Text } from "@astryxdesign/core/Text"

/**
 * Order status filters as link tabs (the view lives in the URL), each with how many orders it
 * holds under the other filters. Processing counts in tangerine: those orders are still
 * waiting for numbers.
 */
export function StatusTabs({
  value,
  tabs,
}: {
  value: string
  tabs: { value: string; label: string; href: string; count: number }[]
}) {
  return (
    <TabList value={value} onChange={() => {}} hasDivider aria-label="Filter by status">
      {tabs.map((t) => (
        <Tab
          key={t.value}
          value={t.value}
          label={t.label}
          href={t.href}
          endContent={
            t.count > 0 ? (
              <Text type="inherit" className="num">
                <Badge variant={t.value === "processing" ? "orange" : "neutral"} label={String(t.count)} />
              </Text>
            ) : undefined
          }
        />
      ))}
    </TabList>
  )
}
