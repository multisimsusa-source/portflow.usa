import Link from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark, CarrierName } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { logoUrl, type PublicCarrier } from "@/lib/data/public"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Columns that never leave one card alone on the last row at desktop width. */
const columns = (n: number) =>
  n <= 2 ? "sm:grid-cols-2" : n === 3 || n % 3 === 0 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4"

/**
 * The carrier price grid: one card per carrier with its logo, display price, line terms and a
 * link to its page; the link covers the whole card. Prices are display only; the dealer's own
 * price shows in the portal.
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
    <ul data-stagger className={cn("grid grid-cols-1 gap-4 md:gap-5", columns(carriers.length))}>
      {carriers.map((carrier, index) => (
        <li key={carrier.id}>
          <Card padding={0} className="relative h-full transition-colors hover:border-foreground/30 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
            <VStack gap={6} className="h-full p-5 md:p-6">
              <HStack gap={3} vAlign="center">
                <CarrierMark
                  name={carrier.name}
                  slug={carrier.slug}
                  logoUrl={logoUrl(carrier.logo_path)}
                  index={index}
                />
                <Text weight="semibold" className="text-base">
                  <CarrierName name={carrier.name} />
                </Text>
              </HStack>

              <VStack gap={1}>
                <Text color="secondary" className="text-sm">
                  Per number
                </Text>
                <Text weight="semibold" className="num text-3xl tracking-tight">
                  {money(carrier.display_price_cents)}
                </Text>
              </VStack>

              <dl className="grid gap-2 border-t pt-4 text-sm">
                <HStack gap={3} justify="between">
                  <dt><Text color="secondary">Line</Text></dt>
                  <dd className="text-right"><Text>{carrier.line_type}</Text></dd>
                </HStack>
                <HStack gap={3} justify="between">
                  <dt><Text color="secondary">Valid for</Text></dt>
                  <dd className="text-right">
                    <Text>
                      <Text type="inherit" className="num">{carrier.validity_days}</Text>{" "}
                      {carrier.validity_days === 1 ? "day" : "days"}
                    </Text>
                  </dd>
                </HStack>
                <HStack gap={3} justify="between">
                  <dt><Text color="secondary">Delivery</Text></dt>
                  <dd className="text-right"><Text>{carrier.delivery_time}</Text></dd>
                </HStack>
              </dl>

              <Link
                href={`/carriers/${carrier.slug}`}
                className="group mt-auto inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-xl transition-colors hover:text-primary"
              >
                <Text type="inherit" color="inherit" className="sr-only">{carrier.name} port numbers: </Text>
                Prices and details
                <Glyph
                  name="arrowRight"
                  size="sm"
                  className="transition-transform motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
            </VStack>
          </Card>
        </li>
      ))}
    </ul>
  )
}
