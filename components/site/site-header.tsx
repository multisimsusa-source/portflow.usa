import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"

import { Wordmark } from "@/components/patterns/wordmark"
import { MobileNav } from "@/components/site/mobile-nav"
import { siteNav } from "@/lib/site"
import { ThemeToggle } from "@/components/patterns/theme-toggle"

/** Quiet chrome: wordmark, the page links, a text link to the portal and one outline button. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <HStack
        gap={3}
        vAlign="center"
        className="mx-auto h-16 max-w-6xl px-5 sm:gap-6 md:px-8"
      >
        <Link href="/" label="Portflow USA home" color="inherit">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <HStack as="ul" gap={1} vAlign="center">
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
          </HStack>
        </nav>
        <HStack
          gap={2}
          vAlign="center"
          className="ml-auto shrink-0 sm:gap-4 lg:ml-0"
        >
          <HStack as="span" className="hidden lg:contents">
            <ThemeToggle />
          </HStack>
          <Link
            href="/login"
            color="secondary"
            weight="medium"
            size="sm"
            className="hidden whitespace-nowrap transition-colors hover:text-foreground sm:inline"
          >
            Portal login
          </Link>
          <Button
            href="/request-access"
            variant="secondary"
            label="Become a dealer"
          />
          <HStack as="span" className="contents lg:hidden">
            <MobileNav />
          </HStack>
        </HStack>
      </HStack>
    </header>
  )
}
