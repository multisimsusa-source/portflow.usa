"use client"

import { Tab, TabList } from "@astryxdesign/core/TabList"

/**
 * Tabs that are links: the selected tab comes from the URL, so reload, back and
 * shared links keep the view. Renders a nav landmark marking the current tab.
 */
export function LinkTabs({
  label,
  value,
  tabs,
  hasDivider,
}: {
  label: string
  value: string
  tabs: { value: string; label: string; href: string }[]
  hasDivider?: boolean
}) {
  return (
    <TabList
      value={value}
      onChange={() => {}}
      hasDivider={hasDivider}
      aria-label={label}
    >
      {tabs.map((t) => (
        <Tab key={t.value} value={t.value} label={t.label} href={t.href} />
      ))}
    </TabList>
  )
}
