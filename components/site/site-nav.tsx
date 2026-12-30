"use client"

import { usePathname } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { TopNav, TopNavItem } from "@astryxdesign/core/TopNav"

import { Wordmark } from "@/components/patterns/wordmark"
import { CarriersNav, isCurrent, type NavCarrier } from "@/components/site/carrier-menu"
import { MobileNav } from "@/components/site/mobile-nav"
import { pageNav } from "@/lib/site"

export type { NavCarrier }

/**
 * The website's bar on Astryx TopNav, as three islands with the page showing between them: wordmark left, Carriers and the page links centred from
 * 1024px, then "Portal login" and "Become a dealer". Below 1024px the links move into the menu sheet.
 */
export function SiteNav({ carriers }: { carriers: NavCarrier[] }) {
  const pathname = usePathname()
  return (
    <TopNav
      label="Main"
      className="hh-bar flex-nowrap"
      heading={
        <Link href="/" label="PortFlow USA home" color="inherit" className="hh-island hh-island-brand">
          <Wordmark />
        </Link>
      }
      centerContent={
        <HStack as="span" vAlign="center" className="hh-island hh-island-links hidden lg:flex">
          <CarriersNav carriers={carriers} />
          {pageNav.map((item) => (
            <TopNavItem key={item.href} label={item.label} href={item.href} isSelected={isCurrent(pathname, item.href)} />
          ))}
        </HStack>
      }
      endContent={
        <HStack as="span" gap={2} vAlign="center" className="hh-island hh-island-end flex-nowrap">
          <HStack as="span" className="hidden sm:contents">
            <TopNavItem label="Portal login" href="/login" />
            <Button href="/request-access" variant="primary" label="Become a dealer" />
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
