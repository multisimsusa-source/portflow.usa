"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export const portalNav = [
  { href: "/portal", label: "Home" },
  { href: "/portal/orders", label: "Orders" },
  { href: "/portal/wallet", label: "Wallet" },
  { href: "/portal/account", label: "Account" },
] as const

const isActive = (pathname: string, href: string) => (href === "/portal" ? pathname === href : pathname.startsWith(href))

export function PortalNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Portal" className="hidden items-center gap-1 md:flex">
      {portalNav.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
              active && "bg-muted text-foreground"
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export function PortalMobileNav({ businessName, signOut }: { businessName: string; signOut: () => Promise<void> }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right" className="gap-0 p-5">
        <SheetTitle className="mt-8 text-base">{businessName}</SheetTitle>
        <nav aria-label="Portal" className="mt-4 flex flex-col">
          {portalNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className="border-b py-3.5 text-base font-medium aria-[current=page]:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-2">
          <Link href="/portal/new" onClick={() => setOpen(false)} className={buttonVariants()}>
            New order
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="outline" className="w-full">
              Sign out
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
