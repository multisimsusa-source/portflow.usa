"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Badge } from "@astryxdesign/core/Badge"
import { Icon } from "@astryxdesign/core/Icon"
import { SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { HouseIcon, ListIcon, PlusIcon, UserRoundIcon, WalletIcon, type LucideIcon } from "lucide-react"

import { ValueChange } from "@/components/patterns/value-change"
import { plural } from "@/lib/format"

type Item = { href: string; label: string; icon: LucideIcon; count?: boolean }

const portalNav: Item[] = [
  { href: "/portal", label: "Home", icon: HouseIcon },
  { href: "/portal/new", label: "New order", icon: PlusIcon },
  { href: "/portal/orders", label: "Orders", icon: ListIcon, count: true },
  { href: "/portal/wallet", label: "Wallet", icon: WalletIcon },
  { href: "/portal/account", label: "Account", icon: UserRoundIcon },
]

const isActive = (pathname: string, href: string) =>
  href === "/portal" ? pathname === href : pathname.startsWith(href)

export type Waiting = { orders: number; numbers: number }

/**
 * The portal's destinations, lit like the console's. Orders carries the count of numbers
 * still waiting, in tangerine, because that is work on its way.
 */
export function PortalNavItems({ waiting }: { waiting: Waiting }) {
  const pathname = usePathname()
  // The clicked item lights at once, while the next page loads; it lapses when the path changes.
  const [clicked, setClicked] = useState<{ from: string; href: string } | null>(null)
  const current = clicked?.from === pathname ? clicked.href : pathname
  return (
    <SideNavSection title="Portal" isHeaderHidden>
      {portalNav.map((item) => (
        <SideNavItem
          key={item.href}
          href={item.href}
          label={item.label}
          icon={<Icon icon={item.icon} size="sm" />}
          isSelected={isActive(current, item.href)}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && item.href !== pathname) setClicked({ from: pathname, href: item.href })
          }}
          endContent={
            item.count &&
            waiting.numbers > 0 && (
              <Text type="inherit" className="num">
                <Badge
                  variant="orange"
                  label={
                    <>
                      <ValueChange value={waiting.numbers}>{waiting.numbers}</ValueChange>
                      <VisuallyHidden>{` ${waiting.numbers === 1 ? "number" : "numbers"} waiting in ${plural(waiting.orders, "order")}`}</VisuallyHidden>
                    </>
                  }
                />
              </Text>
            )
          }
        />
      ))}
    </SideNavSection>
  )
}
