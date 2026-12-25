"use client"

import { usePathname } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav"

import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { Wordmark } from "@/components/patterns/wordmark"
import { CarriersNav, isCurrent, type NavCarrier } from "@/components/site/carrier-menu"
import { MobileNav } from "@/components/site/mobile-nav"
import { pageNav } from "@/lib/site"

export type { NavCarrier }

/**
 * The website's bar on Astryx TopNav: wordmark left, Carriers and the page links centred from
 * 1024px, then the theme switch, "Portal login" and the outline "Become a dealer" (the page keeps
 * the one emerald button). Below 1024px the links move into the menu sheet.
 */
export function SiteNav({ carriers }: { carriers: NavCarrier[] }) {
  const pathname = usePathname()
  return (
    <TopNav
      label="Main"
      className="mx-auto h-16 max-w-6xl flex-nowrap gap-0 px-5 md:px-8 lg:gap-3"
      heading={
        <Link href="/" label="PortFlow USA home" color="inherit" className="rounded-md">
          <Wordmark />
        </Link>
      }
      centerContent={
        <HStack as="span" gap={1} vAlign="center" className="hidden lg:flex">
          <CarriersNav carriers={carriers} />
          {pageNav.map((item) => (
            <TopNavItem key={item.href} label={item.label} href={item.href} isSelected={isCurrent(pathname, item.href)} />
          ))}
        </HStack>
      }
      endContent={
        <HStack as="span" gap={2} vAlign="center" className="flex-nowrap sm:gap-3">
          <HStack as="span" className="hidden lg:contents">
            <ThemeToggle />
          </HStack>
          <HStack as="span" className="hidden sm:contents">
            <TopNavItem label="Portal login" href="/login" />
            <Button href="/request-access" variant="secondary" label="Become a dealer" />
          </HStack>
          {/* On phones returning dealers (the most frequent visitors) sign in with one tap;
              "Become a dealer" is the page's own emerald button and sits in the menu. */}
          <HStack as="span" className="contents sm:hidden">
            <Button href="/login" variant="secondary" label="Portal login" />
          </HStack>
          <HStack as="span" className="contents lg:hidden">
            <MobileNav carriers={carriers} />
          </HStack>
        </HStack>
      }
    />
  )
}
