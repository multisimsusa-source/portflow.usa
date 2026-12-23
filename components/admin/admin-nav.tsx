"use client"

import { usePathname } from "next/navigation"
import { Badge } from "@astryxdesign/core/Badge"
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

type Item = {
  href: string
  label: string
  icon: LucideIcon
  count?: "queue" | "requests"
  ownerOnly?: boolean
}

const items: Item[] = [
  { href: "/admin", label: "Overview", icon: LayoutGridIcon, ownerOnly: true },
  {
    href: "/admin/queue",
    label: "Queue",
    icon: ListOrderedIcon,
    count: "queue",
  },
  { href: "/admin/orders", label: "Orders", icon: BoxesIcon, ownerOnly: true },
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
    href: "/admin/carriers",
    label: "Carriers",
    icon: RadioTowerIcon,
    ownerOnly: true,
  },
  { href: "/admin/agents", label: "Agents", icon: UsersIcon, ownerOnly: true },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: SettingsIcon,
    ownerOnly: true,
  },
]

export type NavCounts = { queue: number; queueOrders: number; requests: number }

/** The console's destinations. Waiting numbers count in tangerine, access requests in the navy info tint. */
export function AdminNavItems({
  owner,
  counts,
}: {
  owner: boolean
  counts: NavCounts
}) {
  const pathname = usePathname()
  return (
    <SideNavSection title="Console" isHeaderHidden>
      {items
        .filter((i) => owner || !i.ownerOnly)
        .map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href)
          const count = item.count ? counts[item.count] : 0
          return (
            <SideNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={<Icon icon={item.icon} size="sm" />}
              size="sm"
              isSelected={active}
              endContent={
                count > 0 && (
                  <Text type="inherit" className="num">
                    <Badge
                      variant={item.count === "queue" ? "orange" : "info"}
                      label={
                        <>
                          {count}
                          <VisuallyHidden>
                            {item.count === "queue"
                              ? ` numbers waiting in ${counts.queueOrders} ${counts.queueOrders === 1 ? "order" : "orders"}`
                              : " pending"}
                          </VisuallyHidden>
                        </>
                      }
                    />
                  </Text>
                )
              }
            />
          )
        })}
    </SideNavSection>
  )
}
