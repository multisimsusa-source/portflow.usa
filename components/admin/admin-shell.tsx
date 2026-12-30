"use client"

import { useAppShellMobile } from "@astryxdesign/core/AppShell"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { SizeProvider } from "@astryxdesign/core/SizeContext"
import {
  BoxesIcon,
  InboxIcon,
  LayoutGridIcon,
  ListOrderedIcon,
  PaletteIcon,
  PlusIcon,
  RadioTowerIcon,
  SettingsIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react"

import { AdminNavItems, type NavCounts } from "@/components/admin/admin-nav"
import { useQueueWatch } from "@/components/admin/queue-watch"
import { AccountMenu, type AccountLink } from "@/components/patterns/account-menu"
import type { Command, SearchIn } from "@/components/patterns/command-menu"
import { ConsoleFrame } from "@/components/patterns/console-frame"
import { ShellBrand, Wordmark } from "@/components/patterns/wordmark"

const ownerLinks: AccountLink[] = [
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon },
  ...(process.env.NODE_ENV !== "production" ? [{ label: "Design system", href: "/admin/design", icon: PaletteIcon }] : []),
]

/** Everything the owner can reach from the command menu. */
const ownerCommands: Command[] = [
  { id: "overview", label: "Overview", group: "Go to", icon: LayoutGridIcon, href: "/admin", also: ["home dashboard"] },
  { id: "queue", label: "Queue", group: "Go to", icon: ListOrderedIcon, href: "/admin/queue", also: ["waiting fill deliver"] },
  { id: "orders", label: "Orders", group: "Go to", icon: BoxesIcon, href: "/admin/orders" },
  { id: "dealers", label: "Dealers", group: "Go to", icon: StoreIcon, href: "/admin/dealers", also: ["funds wallet balance"] },
  { id: "requests", label: "Access requests", group: "Go to", icon: InboxIcon, href: "/admin/requests", also: ["approve pending"] },
  { id: "agents", label: "Agents", group: "Go to", icon: UsersIcon, href: "/admin/agents", also: ["staff team invite"] },
  { id: "carriers", label: "Carriers", group: "Go to", icon: RadioTowerIcon, href: "/admin/carriers", also: ["prices logo"] },
  { id: "settings", label: "Settings", group: "Go to", icon: SettingsIcon, href: "/admin/settings", also: ["whatsapp email password two-step"] },
  { id: "new-dealer", label: "New dealer", group: "Start", icon: PlusIcon, href: "/admin/dealers/new", also: ["add create"] },
  { id: "new-carrier", label: "New carrier", group: "Start", icon: PlusIcon, href: "/admin/carriers/new", also: ["add create"] },
]
const agentCommands = ownerCommands.filter((c) => c.id === "queue")
const ownerSearches: SearchIn[] = [
  { label: "Search orders", href: (q) => `/admin/orders?q=${encodeURIComponent(q)}` },
  { label: "Search dealers", href: (q) => `/admin/dealers?q=${encodeURIComponent(q)}` },
]
const noSearches: SearchIn[] = []
const ownerOrder = (n: number) => `/admin/orders/${n}`
const agentOrder = (n: number) => `/admin/queue/${n}`

/**
 * Owner and agent console: the shared frame (ConsoleFrame) with grouped destinations, the numbers
 * waiting in the command bar, and a page-wide banner whenever live queue updates stop.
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
  const isLost = useQueueWatch()
  return (
    <SizeProvider value="sm">
      <ConsoleFrame
        label="Console"
        commands={owner ? ownerCommands : agentCommands}
        searches={owner ? ownerSearches : noSearches}
        orderHref={owner ? ownerOrder : agentOrder}
        brand={({ isCollapsed, collapse, search }) => (
          <ConsoleBrand
            href={owner ? "/admin" : "/admin/queue"}
            surface={owner ? "Owner console" : "Agent console"}
            isCollapsed={isCollapsed}
            end={collapse}
            search={search}
          />
        )}
        nav={(isCollapsed) => <AdminNavItems owner={owner} counts={counts} isCollapsed={isCollapsed} />}
        account={(isCollapsed) => (
          <AccountMenu name={name} description={owner ? "Owner" : "Agent"} links={owner ? ownerLinks : []} isCollapsed={isCollapsed} />
        )}
        banner={
          isLost ? (
            <Banner
              className="motion-enter"
              status="warning"
              container="section"
              title="Live updates paused"
              description="New orders and the waiting count stop updating until the connection is back. Reload to check the queue now."
              endContent={<Button size="sm" variant="secondary" label="Reload" onClick={() => window.location.reload()} />}
              collapsible={false}
            />
          ) : undefined
        }
      >
        {children}
      </ConsoleFrame>
    </SizeProvider>
  )
}

/**
 * The wordmark over the console's name in the side nav; in the phone and tablet bar (below
 * 1024px) the wordmark and the search, so the bar's one line never clips it.
 */
function ConsoleBrand({
  href,
  surface,
  isCollapsed,
  end,
  search,
}: {
  href: string
  surface: string
  isCollapsed: boolean
  end: React.ReactNode
  search: React.ReactNode
}) {
  const { isMobile } = useAppShellMobile()
  if (!isMobile) return <ShellBrand href={href} surface={surface} isCollapsed={isCollapsed} end={end} />
  return (
    <HStack gap={2} justify="between" align="center" className="w-full">
      <Link href={href} color="inherit" label={`PortFlow USA ${surface}, home`} className="rounded-md">
        <Wordmark />
      </Link>
      {search}
    </HStack>
  )
}
