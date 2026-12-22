import Link from "next/link"

import { Wordmark } from "@/components/patterns/wordmark"
import { buttonVariants } from "@/components/ui/button"
import { MobileNav } from "@/components/site/mobile-nav"
import { siteNav } from "@/lib/site"
import { cn } from "@/lib/utils"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
        <Link href="/" className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="Portflow USA home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
          {siteNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Link href="/request-access" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>
            Become a dealer
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Portal login
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
