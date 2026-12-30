import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"

import { CarrierTile } from "@/components/site/carrier-tile"
import { logoUrl, type PublicCarrier } from "@/lib/data/public"
import { cn } from "@/lib/utils"

/** Columns of 12 each card takes: a lead across the full row when the count is odd, then uneven pairs that swap sides. */
function span(index: number, count: number) {
  const lead = count % 2
  if (index < lead) return "lg:col-span-12"
  return [7, 5, 5, 7][(index - lead) % 4] === 7 ? "lg:col-span-7" : "lg:col-span-5"
}

/**
 * The carriers as oversized SIM cards, each in its own colour. They stand up out of the page as it
 * scrolls. Any number of carriers fills its rows: see span().
 * Prices are display only; the dealer's own price shows in the portal.
 */
export function CarrierCards({ carriers }: { carriers: PublicCarrier[] }) {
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
    <ul className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:gap-8">
      {carriers.map((carrier, index) => (
        <li key={carrier.id} className={cn("hh-slot", span(index, carriers.length))}>
          <CarrierTile
            index={index}
            carrier={{
              slug: carrier.slug,
              name: carrier.name,
              logoUrl: logoUrl(carrier.logo_path),
              lineType: carrier.line_type,
              validityDays: carrier.validity_days,
              deliveryTime: carrier.delivery_time,
              priceCents: carrier.display_price_cents,
            }}
          />
        </li>
      ))}
    </ul>
  )
}
