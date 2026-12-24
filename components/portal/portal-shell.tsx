"use client"

import { useState } from "react"
import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell"
import { Avatar } from "@astryxdesign/core/Avatar"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Item } from "@astryxdesign/core/Item"
import { Link } from "@astryxdesign/core/Link"
import { SideNav } from "@astryxdesign/core/SideNav"
import { VStack } from "@astryxdesign/core/VStack"
import { LogOutIcon } from "lucide-react"

import { BrandMark, Wordmark } from "@/components/patterns/wordmark"
import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { BalanceLink } from "@/components/portal/balance-link"
import { PortalNavItems, type Waiting } from "@/components/portal/portal-nav"
import { signOut } from "@/lib/actions/auth"

/**
 * Dealer portal frame, the same shape as the owner console: a side nav on the canvas ground
 * with the wordmark, the balance (always one glance away; it opens the wallet), the
 * destinations and the signed-in dealer. On desktop the nav folds to an icon rail; below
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
  const nav = (
    <SideNav
      aria-label="Portal"
      collapsible={{ isCollapsed: collapsed, onCollapsedChange: setCollapsed, buttonLabel: collapsed ? "Expand navigation" : "Collapse navigation" }}
      header={<Brand balanceCents={balanceCents} isCollapsed={collapsed} />}
      topContent={<SideBalance balanceCents={balanceCents} isCollapsed={collapsed} />}
      footer={<Account fullName={fullName} businessName={businessName} isCollapsed={collapsed} />}
    >
      <PortalNavItems waiting={waiting} />
    </SideNav>
  )

  return (
    <AppShell sideNav={nav} variant="section" height="auto" mobileNav={{ breakpoint: "lg", defaultIsMobile: isPhone }}>
      <VStack className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">{children}</VStack>
    </AppShell>
  )
}

/** The wordmark; in the phone bar the balance sits beside it, so it is never out of sight. */
function Brand({ balanceCents, isCollapsed }: { balanceCents: number; isCollapsed: boolean }) {
  const { isMobile } = useAppShellMobile()
  const home = (
    <Link href="/portal" color="inherit" label="Portal home">
      {isCollapsed && !isMobile ? <BrandMark /> : <Wordmark compact />}
    </Link>
  )
  if (!isMobile) return home
  return (
    <HStack gap={3} justify="between" align="center" className="w-full">
      {home}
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

/** Who is signed in, the theme toggle and sign out; on the folded rail, just the two buttons. */
function Account({ fullName, businessName, isCollapsed }: { fullName: string; businessName: string; isCollapsed: boolean }) {
  const { isMobile } = useAppShellMobile()
  const signOutButton = (
    <form action={signOut}>
      <Button type="submit" variant="ghost" icon={<Icon icon={LogOutIcon} />} isIconOnly label="Sign out" tooltip="Sign out" />
    </form>
  )
  if (isCollapsed && !isMobile)
    return (
      <VStack gap={1} hAlign="center">
        <ThemeToggle />
        {signOutButton}
      </VStack>
    )
  return (
    <Item
      label={fullName}
      description={businessName}
      labelLines={1}
      descriptionLines={1}
      startContent={<Avatar name={fullName} size="sm" tooltip={false} />}
      endContent={
        <HStack gap={1} vAlign="center">
          <ThemeToggle />
          {signOutButton}
        </HStack>
      }
    />
  )
}
