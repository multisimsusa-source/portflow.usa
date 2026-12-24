"use client"

import { useState, useTransition } from "react"
import { AppShell } from "@astryxdesign/core/AppShell"
import { Avatar } from "@astryxdesign/core/Avatar"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { Icon } from "@astryxdesign/core/Icon"
import { Item } from "@astryxdesign/core/Item"
import { SideNav, SideNavHeading } from "@astryxdesign/core/SideNav"
import { SizeProvider } from "@astryxdesign/core/SizeContext"
import { VStack } from "@astryxdesign/core/VStack"
import {
  ChevronsUpDownIcon,
  LogOutIcon,
  MoonIcon,
  PaletteIcon,
  SettingsIcon,
  SunIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { AdminNavItems, type NavCounts } from "@/components/admin/admin-nav"
import { useQueueWatch } from "@/components/admin/queue-watch"
import { BrandMark } from "@/components/patterns/wordmark"
import { signOut } from "@/lib/actions/auth"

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
      header={
        <SideNavHeading
          heading="Portflow USA"
          subheading={owner ? "Owner console" : "Agent console"}
          headingHref={owner ? "/admin" : "/admin/queue"}
          icon={<BrandMark className="h-6" />}
        />
      }
      footer={<AccountMenu owner={owner} name={name} />}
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
        <VStack className="mx-auto w-full max-w-7xl px-4 pt-5 pb-12 md:px-8 md:pt-7">
          {children}
        </VStack>
      </AppShell>
    </SizeProvider>
  )
}

/** The signed-in person: name and role, with theme, settings and sign out in a menu. */
function AccountMenu({ owner, name }: { owner: boolean; name: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [leaving, start] = useTransition()
  const dark = resolvedTheme === "dark"
  const items = [
    {
      label: dark ? "Light theme" : "Dark theme",
      icon: <Icon icon={dark ? SunIcon : MoonIcon} size="sm" />,
      endContent: <kbd className="num text-xs text-muted-foreground">D</kbd>,
      onClick: () => setTheme(dark ? "light" : "dark"),
    },
    ...(owner
      ? [
          {
            label: "Settings",
            icon: <Icon icon={SettingsIcon} size="sm" />,
            href: "/admin/settings",
          },
        ]
      : []),
    ...(owner && process.env.NODE_ENV !== "production"
      ? [
          {
            label: "Design system",
            icon: <Icon icon={PaletteIcon} size="sm" />,
            href: "/admin/design",
          },
        ]
      : []),
    { type: "divider" as const },
    {
      label: leaving ? "Signing out" : "Sign out",
      icon: <Icon icon={LogOutIcon} size="sm" />,
      isDisabled: leaving,
      onClick: () => start(() => signOut()),
    },
  ]
  return (
    <DropdownMenu
      items={items}
      placement="above"
      menuWidth={224}
      renderTrigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`Account: ${name}, ${owner ? "owner" : "agent"}`}
          className="w-full cursor-pointer rounded-md text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Item
            as="span"
            density="compact"
            label={name}
            description={owner ? "Owner" : "Agent"}
            labelLines={1}
            startContent={<Avatar name={name} size={28} tooltip={false} />}
            endContent={
              <Icon icon={ChevronsUpDownIcon} size="sm" color="secondary" />
            }
          />
        </button>
      )}
    />
  )
}
