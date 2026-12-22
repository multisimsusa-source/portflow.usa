import Link from "next/link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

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
      <VStack gap={1} hAlign="center" className="rounded-xl border px-6 py-12 text-center">
        <Text as="p" weight="semibold">
          The carrier list is being updated
        </Text>
        <Text as="p" color="secondary">
          Message us for the carriers available today.
        </Text>
      </VStack>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border">
      <div
        aria-hidden
        className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] gap-6 border-b bg-canvas px-6 py-3 md:grid"
      >
        {["Carrier", "Line", "Valid for", "Delivery", "Price"].map((h) => (
          <Text key={h} color="secondary" className={h === "Price" ? "text-right text-xs" : "text-xs"}>
            {h}
          </Text>
        ))}
      </div>
      <ul className="divide-y">
        {carriers.map((carrier, index) => (
          <li key={carrier.id}>
            <Link
              href={`/carriers/${carrier.slug}`}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-5 transition-colors outline-none hover:bg-canvas focus-visible:bg-canvas focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)_2rem] md:gap-6 md:px-6"
            >
              <span className="flex items-center gap-4">
                <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={logoUrl(carrier.logo_path)} index={index} />
                <Text weight="semibold" className="text-base">
                  {carrier.name}
                </Text>
              </span>
              <Text weight="semibold" className="num text-right text-xl md:hidden">
                {money(carrier.display_price_cents)}
              </Text>
              <Text color="secondary" className="col-span-2 text-sm md:col-span-1">
                <span className="md:hidden">
                  {carrier.line_type}, valid {plural(carrier.validity_days, "day")}. {carrier.delivery_time}.
                </span>
                <span className="hidden md:inline">{carrier.line_type}</span>
              </Text>
              <Text color="secondary" className="num hidden text-sm md:block">
                {plural(carrier.validity_days, "day")}
              </Text>
              <Text color="secondary" className="hidden text-sm md:block">
                {carrier.delivery_time}
              </Text>
              <Text weight="semibold" className="num hidden text-right text-lg md:block">
                {money(carrier.display_price_cents)}
              </Text>
              <Glyph
                name="arrowRight"
                size="sm"
                className="hidden justify-self-end text-muted-foreground transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-foreground md:block"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
