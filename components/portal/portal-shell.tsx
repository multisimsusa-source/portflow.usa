import Link from "next/link"
import { LogOutIcon, PlusIcon } from "lucide-react"

import { Wordmark } from "@/components/patterns/wordmark"
import { PortalMobileNav, PortalNav } from "@/components/portal/portal-nav"
import { Button, buttonVariants } from "@/components/ui/button"
import { signOut } from "@/lib/actions/auth"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Dealer portal frame: the balance is always in view, New order is always one tap away. */
export function PortalShell({ businessName, balanceCents, children }: { businessName: string; balanceCents: number; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:gap-6 md:px-8">
          <Link href="/portal" className="shrink-0 rounded-sm focus-visible:ring-3 focus-visible:ring-ring/25 focus-visible:outline-none">
            <Wordmark compact />
            <span className="sr-only">Portal home</span>
          </Link>
          <PortalNav />
          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <Link
              href="/portal/wallet"
              className={cn(
                "flex flex-col items-end rounded-md px-2 py-1 leading-tight transition-colors hover:bg-muted",
                balanceCents <= 0 && "text-danger-ink"
              )}
            >
              <span className="text-xs text-muted-foreground">Balance</span>
              <span className="num text-sm font-semibold">{money(balanceCents)}</span>
            </Link>
            <Link href="/portal/new" className={cn(buttonVariants(), "hidden md:inline-flex")}>
              <PlusIcon data-icon="inline-start" />
              New order
            </Link>
            <form action={signOut} className="hidden md:block">
              <Button type="submit" variant="ghost" size="icon" aria-label="Sign out" title="Sign out">
                <LogOutIcon />
              </Button>
            </form>
            <PortalMobileNav businessName={businessName} signOut={signOut} />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-10">
        {children}
      </main>
    </div>
  )
}
