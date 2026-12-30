"use client"

import { useAppShellMobile } from "@astryxdesign/core/AppShell"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { HouseIcon, ListIcon, PlusIcon, UserRoundIcon, WalletIcon } from "lucide-react"

import { AccountMenu } from "@/components/patterns/account-menu"
import type { Command, SearchIn } from "@/components/patterns/command-menu"
import { ConsoleFrame } from "@/components/patterns/console-frame"
import { ShellBrand, Wordmark } from "@/components/patterns/wordmark"
import { BalanceLink } from "@/components/portal/balance-link"
import { PortalNavItems, type Waiting } from "@/components/portal/portal-nav"

const commands: Command[] = [
  { id: "home", label: "Home", group: "Go to", icon: HouseIcon, href: "/portal" },
  { id: "orders", label: "Orders", group: "Go to", icon: ListIcon, href: "/portal/orders", also: ["numbers delivered"] },
  { id: "wallet", label: "Wallet", group: "Go to", icon: WalletIcon, href: "/portal/wallet", also: ["balance funds payment"] },
  { id: "account", label: "Account", group: "Go to", icon: UserRoundIcon, href: "/portal/account", also: ["password details"] },
  { id: "new", label: "New order", group: "Start", icon: PlusIcon, href: "/portal/new", also: ["buy numbers place"] },
]
const searches: SearchIn[] = [{ label: "Search orders", href: (q) => `/portal/orders?q=${encodeURIComponent(q)}` }]
const orderHref = (n: number) => `/portal/orders/${n}`

/**
 * Dealer portal: the shared frame (ConsoleFrame) with the balance one glance away under the
 * wordmark (it opens the wallet) and New order in the command bar. Below 1024px the balance and
 * the search move into the phone bar.
 */
export function PortalShell({
  businessName,
  fullName,
  balanceCents,
  waiting,
  isPhone = false,
  children,
}: {
  businessName: string
  fullName: string
  balanceCents: number
  waiting: Waiting
  /** From the request's user agent, so a phone gets the phone bar in the first paint. */
  isPhone?: boolean
  children: React.ReactNode
}) {
  return (
    <ConsoleFrame
      label="Portal"
      isPhone={isPhone}
      commands={commands}
      searches={searches}
      orderHref={orderHref}
      brand={({ isCollapsed, collapse, search }) => (
        <Brand balanceCents={balanceCents} isCollapsed={isCollapsed} end={collapse} search={search} />
      )}
      topContent={(isCollapsed) => <SideBalance balanceCents={balanceCents} isCollapsed={isCollapsed} />}
      nav={() => <PortalNavItems waiting={waiting} />}
      account={(isCollapsed) => <AccountMenu name={fullName} description={businessName} isCollapsed={isCollapsed} />}
    >
      {children}
    </ConsoleFrame>
  )
}

/**
 * The wordmark over "Dealer portal"; in the phone bar the wordmark alone, with the balance
 * beside it so it is never out of sight.
 */
function Brand({ balanceCents, isCollapsed, end, search }: { balanceCents: number; isCollapsed: boolean; end: React.ReactNode; search: React.ReactNode }) {
  const { isMobile } = useAppShellMobile()
  if (!isMobile) return <ShellBrand href="/portal" surface="Dealer portal" isCollapsed={isCollapsed} end={end} />
  return (
    <HStack gap={2} justify="between" align="center" className="w-full">
      <Link href="/portal" color="inherit" label="PortFlow USA Dealer portal, home" className="rounded-md">
        <Wordmark />
      </Link>
      <HStack gap={0} align="center">
        <BalanceLink balanceCents={balanceCents} isCompact />
        {search}
      </HStack>
    </HStack>
  )
}

/** The balance card under the wordmark; on phones the bar already shows it. */
function SideBalance({ balanceCents, isCollapsed }: { balanceCents: number; isCollapsed: boolean }) {
  const { isMobile } = useAppShellMobile()
  if (isMobile) return null
  return <BalanceLink balanceCents={balanceCents} isIconOnly={isCollapsed} />
}
