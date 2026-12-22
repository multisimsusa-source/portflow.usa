import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"

import { Wordmark } from "@/components/patterns/wordmark"
import { MobileNav } from "@/components/site/mobile-nav"
import { siteNav } from "@/lib/site"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:px-8">
        <Link href="/" label="Portflow USA home" color="inherit">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {siteNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  color="secondary"
                  weight="medium"
                  size="sm"
                  className="rounded-md px-3 py-2 whitespace-nowrap transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <HStack gap={2} vAlign="center" className="ml-auto shrink-0 lg:ml-2">
          <span className="hidden sm:contents">
            <Button href="/request-access" variant="ghost" label="Become a dealer" />
          </span>
          <Button href="/login" variant="secondary" label="Portal login" />
          <span className="contents lg:hidden">
            <MobileNav />
          </span>
        </HStack>
      </div>
    </header>
  )
}
