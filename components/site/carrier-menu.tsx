"use client"

import Link from "next/link"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TopNavItem, TopNavMegaMenu, useTopNavRenderMode } from "@astryxdesign/core/TopNav"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { carriersLink } from "@/lib/site"
import { money, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

export type NavCarrier = {
  slug: string
  name: string
  logoUrl: string | null
  lineType: string
  validityDays: number
  priceCents: number
}

/**
 * Close the mega menu a link sits in and hand focus back to its trigger. Astryx closes the
 * panel on keyboard and touch picks; with client-side navigation the page does not reload,
 * so a mouse pick has to close it too.
 */
export function closeMenuFrom(node: Element | null) {
  const panel = node?.closest<HTMLElement>("[popover]")
  if (!panel?.matches(":popover-open")) return
  const trigger = panel.id ? document.querySelector<HTMLElement>(`[aria-controls="${panel.id}"]`) : null
  panel.hidePopover()
  trigger?.focus({ preventScroll: true })
}

/**
 * One carrier in the Carriers menu: logo, name, line type and validity, and the price per
 * number in mono. In the desktop panel it is a compact row in a two-column grid; in the
 * phone menu it is a full-width row under the Carriers heading.
 */
export function CarrierMenuItem({ carrier, index, onPick }: { carrier: NavCarrier; index: number; onPick?: () => void }) {
  const mode = useTopNavRenderMode()
  const drawer = mode === "drawer"
  return (
    <Link
      href={`/carriers/${carrier.slug}`}
      onClick={(e) => {
        if (drawer) onPick?.()
        else closeMenuFrom(e.currentTarget)
      }}
      className={cn(
        "group flex min-w-0 items-center gap-3 rounded-lg outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-muted",
        drawer ? "min-h-14 py-2 ps-6 pe-3" : "p-3"
      )}
    >
      <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={index} size="sm" />
      <VStack gap={0.5} className="min-w-0 flex-1">
        <Text weight="semibold" className={cn("text-sm", !drawer && "truncate")}>
          {carrier.name}
        </Text>
        <Text type="supporting" className={cn(!drawer && "truncate")}>
          {carrier.lineType}, valid {plural(carrier.validityDays, "day")}
        </Text>
      </VStack>
      <Text weight="semibold" className="num shrink-0 text-sm">
        {money(carrier.priceCents)}
      </Text>
    </Link>
  )
}

/**
 * The panel's last row: what the full rate card adds, and the link to it. The rate card lives
 * on the home page, so this is the one way from the menu to every carrier side by side.
 */
export function CarrierMenuFooter({ onPick }: { onPick?: () => void }) {
  const drawer = useTopNavRenderMode() === "drawer"
  return (
    <HStack
      gap={4}
      vAlign="center"
      hAlign="between"
      className={cn("border-t", drawer ? "mt-1 ps-6 pe-3 pt-2" : "mt-1 px-3 pt-3 pb-1")}
    >
      <Text type="supporting" className={cn(drawer && "sr-only")}>
        Prices are per number. The full list adds delivery times.
      </Text>
      <Link
        href={carriersLink.href}
        onClick={(e) => {
          if (drawer) onPick?.()
          else closeMenuFrom(e.currentTarget)
        }}
        className={cn(
          "group inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
          drawer ? "min-h-11" : "px-1 py-1"
        )}
      >
        All carriers and prices
        <Glyph name="arrowRight" size="sm" className="transition-transform motion-safe:group-hover:translate-x-0.5" />
      </Link>
    </HStack>
  )
}

/** True when `href` is the page being shown (or a page inside it). */
export function isCurrent(pathname: string, href: string) {
  return href !== "/" && !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`))
}

/** The Carriers entry: a mega menu of every carrier with its price, or a plain link when there are none to list. */
export function CarriersNav({ carriers, onPick }: { carriers: NavCarrier[]; onPick?: () => void }) {
  if (!carriers.length) return <TopNavItem label={carriersLink.label} href={carriersLink.href} onClick={onPick} />
  return (
    <TopNavMegaMenu
      label={carriersLink.label}
      items={
        // One fixed-width block spanning the panel's two-column grid, so names and terms read in full.
        <VStack className="col-span-2 lg:w-184">
          <VStack className="grid gap-1 lg:grid-cols-2">
            {carriers.map((carrier, index) => (
              <CarrierMenuItem key={carrier.slug} carrier={carrier} index={index} onPick={onPick} />
            ))}
          </VStack>
          <CarrierMenuFooter onPick={onPick} />
        </VStack>
      }
    />
  )
}
