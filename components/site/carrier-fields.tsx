import Link from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { logoUrl, type PublicCarrier } from "@/lib/data/public"
import { money, plural } from "@/lib/format"

/**
 * The rate card: one row per carrier with its logo, the terms a dealer compares and the
 * display price. Rows on desktop, stacked entries on phones; every row opens the carrier page.
 */
export function CarrierFields({ carriers }: { carriers: PublicCarrier[] }) {
  if (!carriers.length) {
    return (
      <Card padding={0}>
        <EmptyState
          headingLevel={3}
          title="The carrier list is being updated"
          description="Message us for the carriers and prices available today."
          actions={<Button href="/contact" variant="secondary" label="Contact us" />}
        />
      </Card>
    )
  }

  return (
    <Card padding={0} className="overflow-hidden">
      <HStack
        aria-hidden
        className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] gap-6 border-b bg-canvas px-6 py-3 lg:grid"
      >
        {["Carrier", "Line", "Valid for", "Delivery", "Price"].map((h) => (
          <Text
            key={h}
            color="secondary"
            className={h === "Price" ? "text-right text-xs" : "text-xs"}
          >
            {h}
          </Text>
        ))}
      </HStack>
      <ul className="divide-y">
        {carriers.map((carrier, index) => (
          <li key={carrier.id}>
            <Link
              href={`/carriers/${carrier.slug}`}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-5 transition-colors outline-none hover:bg-canvas focus-visible:bg-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] lg:gap-6 lg:px-6"
            >
              <HStack as="span" gap={4} vAlign="center">
                <CarrierMark
                  name={carrier.name}
                  slug={carrier.slug}
                  logoUrl={logoUrl(carrier.logo_path)}
                  index={index}
                />
                <Text weight="semibold" className="text-base">
                  {carrier.name}
                </Text>
              </HStack>
              <Text
                weight="semibold"
                className="num text-right text-xl lg:hidden"
              >
                {money(carrier.display_price_cents)}
              </Text>
              <Text
                color="secondary"
                className="col-span-2 text-sm lg:col-span-1"
              >
                <Text color="inherit" className="lg:hidden">
                  {carrier.line_type}, valid{" "}
                  {plural(carrier.validity_days, "day")}.{" "}
                  {carrier.delivery_time}.
                </Text>
                <Text color="inherit" className="hidden lg:inline">
                  {carrier.line_type}
                </Text>
              </Text>
              {/* Only the figure is mono, so "5 days" keeps one normal word space. */}
              <Text color="secondary" className="hidden text-sm lg:block">
                <Text type="inherit" className="num">{carrier.validity_days}</Text>{" "}
                {carrier.validity_days === 1 ? "day" : "days"}
              </Text>
              <Text color="secondary" className="hidden text-sm lg:block">
                {carrier.delivery_time}
              </Text>
              <Text
                weight="semibold"
                className="num hidden text-right text-lg lg:block"
              >
                {money(carrier.display_price_cents)}
              </Text>
              <Glyph
                name="arrowRight"
                size="sm"
                className="hidden justify-self-end text-muted-foreground transition-[transform,color] motion-safe:group-hover:translate-x-0.5 group-hover:text-foreground lg:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
