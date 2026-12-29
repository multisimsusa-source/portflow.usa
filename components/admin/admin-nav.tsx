"use client"

import { usePathname } from "next/navigation"
import { Icon } from "@astryxdesign/core/Icon"
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import {
  BoxesIcon,
  InboxIcon,
  LayoutGridIcon,
  ListOrderedIcon,
  RadioTowerIcon,
  SettingsIcon,
  StoreIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { ValueChange } from "@/components/patterns/value-change"

type Item = {
  href: string
  label: string
  icon: LucideIcon
  count?: "queue" | "requests"
  ownerOnly?: boolean
}

/** The console's destinations in three groups: daily work, the people it serves, the catalogue. */
const sections: { title: string; items: Item[] }[] = [
  {
    title: "Operations",
    items: [
      {
        href: "/admin",
        label: "Overview",
        icon: LayoutGridIcon,
        ownerOnly: true,
      },
      {
        href: "/admin/queue",
        label: "Queue",
        icon: ListOrderedIcon,
        count: "queue",
      },
      {
        href: "/admin/orders",
        label: "Orders",
        icon: BoxesIcon,
        ownerOnly: true,
      },
    ],
  },
  {
    title: "Accounts",
    items: [
      {
        href: "/admin/dealers",
        label: "Dealers",
        icon: StoreIcon,
        ownerOnly: true,
      },
      {
        href: "/admin/requests",
        label: "Access requests",
        icon: InboxIcon,
        count: "requests",
        ownerOnly: true,
      },
      {
        href: "/admin/agents",
        label: "Agents",
        icon: UsersIcon,
        ownerOnly: true,
      },
    ],
  },
  {
    title: "Setup",
    items: [
      {
        href: "/admin/carriers",
        label: "Carriers",
        icon: RadioTowerIcon,
        ownerOnly: true,
      },
      {
        href: "/admin/settings",
        label: "Settings",
        icon: SettingsIcon,
        ownerOnly: true,
      },
    ],
  },
]

/**
 * A nav icon, emerald when its item is current. In the icon rail the counts can't show, so an
 * item with one carries a dot on its icon: tangerine for the queue, ink for requests.
 */
function navIcon(item: Item, hasDot: boolean, isSelected = false) {
  const icon = <Icon icon={item.icon} size="sm" color={isSelected ? "accent" : "inherit"} />
  if (!hasDot) return icon
  return (
    <span className="relative inline-flex">
      {icon}
      <span
        aria-hidden
        className={`absolute -top-1 -right-1 size-2 rounded-full ring-2 ring-canvas ${item.count === "queue" ? "bg-live" : "bg-foreground/60"}`}
      />
    </span>
  )
}

export type NavCounts = { queue: number; queueOrders: number; requests: number }

/** Whether `href` is the place the person is now: Overview only on its own path, lists with their records. */
function isCurrent(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * The console's destinations, grouped. Waiting numbers count in tangerine (waiting work),
 * access requests in muted ink. Agents see Operations with the queue only.
 */
export function AdminNavItems({
  owner,
  counts,
  isCollapsed = false,
}: {
  owner: boolean
  counts: NavCounts
  /** In the icon rail the counts can't show, so an item with one carries a dot on its icon. */
  isCollapsed?: boolean
}) {
  const pathname = usePathname()
  return sections.map((section) => {
    const items = section.items.filter((i) => owner || !i.ownerOnly)
    if (!items.length) return null
    return (
      <SideNavSection key={section.title} title={section.title}>
        {items.map((item) => {
          const count = item.count ? counts[item.count] : 0
          return (
            <SideNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={navIcon(item, isCollapsed && count > 0)}
              selectedIcon={navIcon(item, isCollapsed && count > 0, true)}
              size="sm"
              isSelected={isCurrent(pathname, item.href)}
              endContent={
                count > 0 && (
                  // A quiet mono figure, not a pill: tangerine for numbers waiting, muted for requests.
                  <Text
                    type="inherit"
                    weight="semibold"
                    className={`num ${item.count === "queue" ? "text-live-ink" : "text-muted-foreground"}`}
                  >
                    <ValueChange value={count}>{count.toLocaleString("en-US")}</ValueChange>
                    <VisuallyHidden>
                      {item.count === "queue"
                        ? ` numbers waiting in ${counts.queueOrders} ${counts.queueOrders === 1 ? "order" : "orders"}`
                        : ` pending`}
                    </VisuallyHidden>
                  </Text>
                )
              }
            />
          )
        })}
      </SideNavSection>
    )
  })
}
