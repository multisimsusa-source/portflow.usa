"use client"

import { useState } from "react"
import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { SideNav, SideNavCollapseButton } from "@astryxdesign/core/SideNav"
import { VStack } from "@astryxdesign/core/VStack"

import { AccountMenu } from "@/components/patterns/account-menu"
import { ShellBrand, Wordmark } from "@/components/patterns/wordmark"
import { BalanceLink } from "@/components/portal/balance-link"
import { PortalNavItems, type Waiting } from "@/components/portal/portal-nav"

/**
 * Dealer portal frame, the same shape as the owner console: a side nav on the canvas ground
 * with the wordmark, the balance (always one glance away; it opens the wallet), the
 * destinations and the signed-in dealer's menu (theme and sign out), as in the console. On desktop the nav folds to an icon rail; below
 * 1024px it is a drawer and the balance moves into the phone bar.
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
  const [collapsed, setCollapsed] = useState(false)
  // The collapse button sits by the wordmark, as in the console.
  const collapsible = {
    isCollapsed: collapsed,
    onCollapsedChange: setCollapsed,
    hasButton: false,
    buttonLabel: collapsed ? "Expand navigation" : "Collapse navigation",
  }
  const nav = (
    <SideNav
      aria-label="Portal"
      collapsible={collapsible}
      header={
        <Brand
          balanceCents={balanceCents}
          isCollapsed={collapsed}
          end={<SideNavCollapseButton collapsible={collapsible} label={collapsible.buttonLabel} size="sm" />}
        />
      }
      topContent={<SideBalance balanceCents={balanceCents} isCollapsed={collapsed} />}
      footer={
        <VStack className="border-t pt-2">
          <AccountMenu name={fullName} description={businessName} isCollapsed={collapsed} />
        </VStack>
      }
    >
      <PortalNavItems waiting={waiting} />
    </SideNav>
  )

  return (
    <AppShell sideNav={nav} variant="section" height="auto" mobileNav={{ breakpoint: "lg", defaultIsMobile: isPhone }}>
      <VStack className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">{children}</VStack>
    </AppShell>
  )
}

/**
 * The wordmark over "Dealer portal"; in the phone bar the wordmark alone, with the balance
 * beside it so it is never out of sight.
 */
function Brand({ balanceCents, isCollapsed, end }: { balanceCents: number; isCollapsed: boolean; end: React.ReactNode }) {
  const { isMobile } = useAppShellMobile()
  if (!isMobile) return <ShellBrand href="/portal" surface="Dealer portal" isCollapsed={isCollapsed} end={end} />
  return (
    <HStack gap={3} justify="between" align="center" className="w-full">
      <Link href="/portal" color="inherit" label="PortFlow USA Dealer portal, home" className="rounded-md">
        <Wordmark />
      </Link>
      <BalanceLink balanceCents={balanceCents} isCompact />
    </HStack>
  )
}

/** The balance card under the wordmark; on phones the bar already shows it. */
function SideBalance({ balanceCents, isCollapsed }: { balanceCents: number; isCollapsed: boolean }) {
  const { isMobile } = useAppShellMobile()
  if (isMobile) return null
  return <BalanceLink balanceCents={balanceCents} isIconOnly={isCollapsed} />
}
