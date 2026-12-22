"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BoxesIcon,
  InboxIcon,
  LayoutGridIcon,
  ListOrderedIcon,
  MenuIcon,
  RadioTowerIcon,
  SettingsIcon,
  StoreIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

import { Wordmark } from "@/components/patterns/wordmark"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

type Item = { href: string; label: string; icon: LucideIcon; count?: "queue" | "requests"; ownerOnly?: boolean }

const items: Item[] = [
  { href: "/admin", label: "Overview", icon: LayoutGridIcon, ownerOnly: true },
  { href: "/admin/queue", label: "Queue", icon: ListOrderedIcon, count: "queue" },
  { href: "/admin/orders", label: "Orders", icon: BoxesIcon, ownerOnly: true },
  { href: "/admin/dealers", label: "Dealers", icon: StoreIcon, ownerOnly: true },
  { href: "/admin/requests", label: "Access requests", icon: InboxIcon, count: "requests", ownerOnly: true },
  { href: "/admin/carriers", label: "Carriers", icon: RadioTowerIcon, ownerOnly: true },
  { href: "/admin/agents", label: "Agents", icon: UsersIcon, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon, ownerOnly: true },
]

export type NavCounts = { queue: number; requests: number }

function NavList({ owner, counts, onNavigate }: { owner: boolean; counts: NavCounts; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Console" className="flex flex-col gap-0.5">
      {items
        .filter((i) => owner || !i.ownerOnly)
        .map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
          const count = item.count ? counts[item.count] : 0
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                active && "bg-muted text-foreground"
              )}
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              <span className="flex-1">{item.label}</span>
              {count > 0 && (
                <span
                  className={cn(
                    "num grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-xs font-semibold",
                    item.count === "queue" ? "bg-live-soft text-live-ink" : "bg-primary text-primary-foreground"
                  )}
                >
                  {count}
                  <span className="sr-only">{item.count === "queue" ? " numbers waiting" : " pending"}</span>
                </span>
              )}
            </Link>
          )
        })}
    </nav>
  )
}

export function AdminSidebar({ owner, counts }: { owner: boolean; counts: NavCounts }) {
  return <NavList owner={owner} counts={counts} />
}

export function AdminMobileNav({ owner, counts, footer }: { owner: boolean; counts: NavCounts; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="left" className="admin-density w-72 gap-0 p-4">
        <SheetTitle className="mb-6">
          <Wordmark compact />
        </SheetTitle>
        <NavList owner={owner} counts={counts} onNavigate={() => setOpen(false)} />
        <div className="mt-auto border-t pt-4">{footer}</div>
      </SheetContent>
    </Sheet>
  )
}
