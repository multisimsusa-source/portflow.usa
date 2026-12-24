"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Divider } from "@astryxdesign/core/Divider"
import { Icon } from "@astryxdesign/core/Icon"
import { MobileNav as AstryxMobileNav } from "@astryxdesign/core/MobileNav"
import { TopNavItem, TopNavRenderContext } from "@astryxdesign/core/TopNav"
import { VStack } from "@astryxdesign/core/VStack"
import { MenuIcon } from "lucide-react"

import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { Wordmark } from "@/components/patterns/wordmark"
import { CarriersNav, isCurrent, type NavCarrier } from "@/components/site/carrier-menu"
import { pageNav } from "@/lib/site"

/**
 * The menu sheet below 1024px, on Astryx MobileNav: Carriers opens in place to list every
 * carrier with its price, then the page links, then the two dealer actions and the theme.
 * The TopNav items render as drawer rows through TopNavRenderContext, as inside AppShell.
 */
export function MobileNav({ carriers }: { carriers: NavCarrier[] }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const close = () => setOpen(false)
  return (
    <>
      <Button
        variant="ghost"
        isIconOnly
        icon={<Icon icon={MenuIcon} />}
        label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />
      <AstryxMobileNav
        isOpen={open}
        onOpenChange={setOpen}
        label="Menu"
        side="end"
        width={360}
        header={<Wordmark />}
      >
        <TopNavRenderContext value="drawer">
          <VStack gap={0.5}>
            <CarriersNav carriers={carriers} onPick={close} />
            {pageNav.map((item) => (
              <TopNavItem
                key={item.href}
                label={item.label}
                href={item.href}
                size="lg"
                isSelected={isCurrent(pathname, item.href)}
                onClick={close}
              />
            ))}
          </VStack>
        </TopNavRenderContext>
        <Divider className="my-4" />
        <VStack gap={2}>
          <Button href="/request-access" onClick={close} variant="primary" width="100%" label="Become a dealer" />
          <Button href="/login" onClick={close} variant="secondary" width="100%" label="Portal login" />
          <ThemeToggle width="100%" />
        </VStack>
      </AstryxMobileNav>
    </>
  )
}
