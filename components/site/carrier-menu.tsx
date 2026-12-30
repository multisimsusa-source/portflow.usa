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
function closeMenuFrom(node: Element | null) {
  const panel = node?.closest<HTMLElement>("[popover]")
  if (!panel?.matches(":popover-open")) return
  const trigger = panel.id ? document.querySelector<HTMLElement>(`[aria-controls="${panel.id}"]`) : null
  panel.hidePopover()
  trigger?.focus({ preventScroll: true })
}

/**
 * One carrier in the Carriers menu, in its own colour: logo, name, line type and validity, and the
 * price per number. In the desktop panel it is an upright card; in the phone menu a full-width row
 * under the Carriers heading.
 */
function CarrierMenuItem({ carrier, index, onPick }: { carrier: NavCarrier; index: number; onPick?: () => void }) {
  const mode = useTopNavRenderMode()
  const drawer = mode === "drawer"
  const terms = `${carrier.lineType}, valid ${plural(carrier.validityDays, "day")}`
  const link = {
    href: `/carriers/${carrier.slug}`,
    "data-carrier": carrier.slug,
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (drawer) onPick?.()
      else closeMenuFrom(e.currentTarget)
    },
  }
  if (drawer) {
    return (
      <Link {...link} className="surface-carrier hh-row-sim flex min-h-18 min-w-0 items-center gap-3 py-2 ps-3 pe-4">
        <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={index} className="border-0" />
        <VStack className="min-w-0 flex-1">
          <Text weight="bold" className="text-base">
            {carrier.name}
          </Text>
          <Text className="text-sm">{terms}</Text>
        </VStack>
        <Text className="figure shrink-0 text-2xl">{money(carrier.priceCents)}</Text>
      </Link>
    )
  }
  return (
    <Link {...link} className="surface-carrier hh-menu-sim">
      <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={index} size="lg" className="hh-menu-logo border-0" />
      <VStack gap={1}>
        <Text className="figure hh-menu-price">{money(carrier.priceCents)}</Text>
        <Text weight="bold" className="pt-1 text-lg">
          {carrier.name}
        </Text>
        <Text className="pe-4 text-sm">{terms}</Text>
      </VStack>
    </Link>
  )
}

/**
 * The panel's last row: what the full rate card adds, and the link to it. The rate card lives
 * on the home page, so this is the one way from the menu to every carrier side by side.
 */
function CarrierMenuFooter({ onPick }: { onPick?: () => void }) {
  const drawer = useTopNavRenderMode() === "drawer"
  return (
    <HStack
      gap={4}
      vAlign="center"
      hAlign="between"
      className={cn("border-t", drawer ? "border-t-0 px-1" : "mt-1 px-2 pt-3 pb-1")}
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

/** Cards in a row of the menu, so five to eight carriers fill two rows. */
const columns = (count: number) => (count <= 4 ? Math.max(count, 2) : Math.ceil(count / 2))

/** The Carriers entry: a mega menu of every carrier with its price, or a plain link when there are none to list. */
export function CarriersNav({ carriers, onPick }: { carriers: NavCarrier[]; onPick?: () => void }) {
  if (!carriers.length) return <TopNavItem label={carriersLink.label} href={carriersLink.href} onClick={onPick} />
  return (
    <TopNavMegaMenu
      label={carriersLink.label}
      items={
        // One block spanning the panel's two-column grid: up to four cards a row.
        <VStack gap={2} className="col-span-2 hh-menu">
          <VStack gap={2} className="hh-menu-list" style={{ "--cols": columns(carriers.length) } as React.CSSProperties}>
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
