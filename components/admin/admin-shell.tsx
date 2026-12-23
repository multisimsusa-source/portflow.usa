"use client"

import { AppShell } from "@astryxdesign/core/AppShell"
import { Button } from "@astryxdesign/core/Button"
import { Item } from "@astryxdesign/core/Item"
import { Link } from "@astryxdesign/core/Link"
import { SideNav } from "@astryxdesign/core/SideNav"
import { SizeProvider } from "@astryxdesign/core/SizeContext"
import { Icon } from "@astryxdesign/core/Icon"
import { VStack } from "@astryxdesign/core/VStack"
import { LogOutIcon } from "lucide-react"

import { AdminNavItems, type NavCounts } from "@/components/admin/admin-nav"
import { QueueWatch } from "@/components/admin/queue-watch"
import { Wordmark } from "@/components/patterns/wordmark"
import { signOut } from "@/lib/actions/auth"
import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { HStack } from "@astryxdesign/core/HStack"

/** Owner and agent console: dense 36px controls, a side nav on desktop, a drawer on phones. */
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
  const nav = (
    <SideNav
      aria-label="Console"
      header={
        <Link
          href={owner ? "/admin" : "/admin/queue"}
          color="inherit"
          label="Console home"
        >
          <Wordmark compact />
        </Link>
      }
      footer={
        <Item
          label={name}
          description={owner ? "Owner" : "Agent"}
          labelLines={1}
          endContent={
            <HStack gap={1} vAlign="center">
              <ThemeToggle />
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  icon={<Icon icon={LogOutIcon} />}
                  isIconOnly
                  label="Sign out"
                  tooltip="Sign out"
                />
              </form>
            </HStack>
          }
        />
      }
    >
      <AdminNavItems owner={owner} counts={counts} />
    </SideNav>
  )

  return (
    <SizeProvider value="sm">
      <QueueWatch />
      <AppShell
        sideNav={nav}
        variant="section"
        height="auto"
        mobileNav={{ breakpoint: "lg" }}
      >
        <VStack className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
          {children}
        </VStack>
      </AppShell>
    </SizeProvider>
  )
}
