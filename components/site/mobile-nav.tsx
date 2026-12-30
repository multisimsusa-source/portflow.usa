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

import { Wordmark } from "@/components/patterns/wordmark"
import { CarriersNav, isCurrent, type NavCarrier } from "@/components/site/carrier-menu"
import { pageNav } from "@/lib/site"

/**
 * The menu below 1024px, the whole window, on Astryx MobileNav: Carriers opens in place to list every
 * carrier with its price, then the page links, then the two dealer actions.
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
        className="hh-menu-button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />
      <AstryxMobileNav
        isOpen={open}
        onOpenChange={setOpen}
        label="Menu"
        side="end"
        className="hh-drawer"
        header={<Wordmark />}
      >
        <TopNavRenderContext value="drawer">
          <VStack gap={1} className="hh-drawer-list">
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
        <VStack gap={3} className="hh-drawer-end">
          <Button href="/request-access" onClick={close} variant="primary" size="lg" width="100%" label="Become a dealer" />
          <Button href="/login" onClick={close} variant="secondary" size="lg" width="100%" label="Portal login" />
        </VStack>
      </AstryxMobileNav>
    </>
  )
}
