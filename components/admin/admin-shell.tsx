"use client"

import { useState } from "react"
import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Link } from "@astryxdesign/core/Link"
import { SideNav } from "@astryxdesign/core/SideNav"
import { SizeProvider } from "@astryxdesign/core/SizeContext"
import { VStack } from "@astryxdesign/core/VStack"
import { PaletteIcon, SettingsIcon } from "lucide-react"

import { AdminNavItems, type NavCounts } from "@/components/admin/admin-nav"
import { useQueueWatch } from "@/components/admin/queue-watch"
import { AccountMenu, type AccountLink } from "@/components/patterns/account-menu"
import { ShellBrand, Wordmark } from "@/components/patterns/wordmark"

const ownerLinks: AccountLink[] = [
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
  ...(process.env.NODE_ENV !== "production" ? [{ label: "Design system", href: "/admin/design", icon: PaletteIcon }] : []),
]

/**
 * Owner and agent console: a grouped side nav (collapsible to an icon rail on desktop, a drawer
 * below 1024px), the signed-in person's menu at its foot, and a page-wide banner whenever live
 * queue updates stop. Dense 36px controls throughout.
 * The dealer portal mirrors this frame: SideNav + SideNavHeading + sections + account menu.
 */
export function AdminShell({
  owner,
  name,
  counts,
  children,
}: {
  owner: boolean
  name: string
  counts: NavCounts
  children: React.ReactNode
}) {
  const live = useQueueWatch()
  const [collapsed, setCollapsed] = useState(false)

  const nav = (
    <SideNav
      aria-label="Console"
      collapsible={{ isCollapsed: collapsed, onCollapsedChange: setCollapsed }}
      header={<ConsoleBrand href={owner ? "/admin" : "/admin/queue"} surface={owner ? "Owner console" : "Agent console"} isCollapsed={collapsed} />}
      footer={<AccountMenu name={name} description={owner ? "Owner" : "Agent"} links={owner ? ownerLinks : []} isCollapsed={collapsed} />}
    >
      <AdminNavItems owner={owner} counts={counts} isCollapsed={collapsed} />
    </SideNav>
  )

  return (
    <SizeProvider value="sm">
      <AppShell
        sideNav={nav}
        variant="section"
        height="auto"
        mobileNav={{ breakpoint: "lg" }}
        banner={
          live === "lost" ? (
            <Banner
              className="motion-enter"
              status="warning"
              container="section"
              title="Live updates paused"
              description="New orders and the waiting count stop updating until the connection is back. Reload to check the queue now."
              endContent={
                <Button
                  size="sm"
                  variant="secondary"
                  label="Reload"
                  onClick={() => window.location.reload()}
                />
              }
              collapsible={false}
            />
          ) : undefined
        }
      >
        <VStack className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 md:px-8 md:pt-8">
          {children}
        </VStack>
      </AppShell>
    </SizeProvider>
  )
}

/**
 * The wordmark over the console's name in the side nav; in the phone and tablet bar (below
 * 1024px) the wordmark alone, as in the dealer portal, so the bar's one line never clips it.
 */
function ConsoleBrand({ href, surface, isCollapsed }: { href: string; surface: string; isCollapsed: boolean }) {
  const { isMobile } = useAppShellMobile()
  if (!isMobile) return <ShellBrand href={href} surface={surface} isCollapsed={isCollapsed} />
  return (
    <Link href={href} color="inherit" label={`PortFlow USA ${surface}, home`} className="rounded-md">
      <Wordmark />
    </Link>
  )
}
