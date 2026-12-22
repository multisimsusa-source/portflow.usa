"use client"

import { useState } from "react"
import Link from "next/link"
import { MenuIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { siteNav } from "@/lib/site"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
        <MenuIcon />
      </SheetTrigger>
      <SheetContent side="right" className="gap-0 p-5">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Mobile" className="mt-10 flex flex-col">
          {siteNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b py-3.5 text-base font-medium text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex flex-col gap-2">
          <Link href="/request-access" onClick={() => setOpen(false)} className={buttonVariants()}>
            Become a dealer
          </Link>
          <Link href="/login" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline" })}>
            Portal login
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
