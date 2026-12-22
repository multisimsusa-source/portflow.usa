import Link from "next/link"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark, mapField } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { logoUrl, type PublicCarrier } from "@/lib/data/public"
import { money, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Carriers laid edge to edge like regions on a map: each a full colour field with its
 * display price and the facts a dealer compares. Rows always fill; there are no empty cells.
 */
export function CarrierFields({ carriers }: { carriers: PublicCarrier[] }) {
  if (!carriers.length) {
    return (
      <Card padding={10}>
        <VStack gap={1} hAlign="center">
          <Text as="p" weight="semibold">
            The carrier list is being updated.
          </Text>
          <Text as="p" type="supporting">
            Message us for the carriers available today.
          </Text>
        </VStack>
      </Card>
    )
  }

  return (
    <ul className="flex flex-wrap gap-[3px] overflow-hidden rounded-lg">
      {carriers.map((carrier, index) => (
        <li key={carrier.id} className={cn("flex min-w-[16rem] grow basis-[16rem] flex-col", mapField(index))}>
          <Link
            href={`/carriers/${carrier.slug}`}
            className="group flex h-full flex-col gap-6 p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <HStack gap={3} vAlign="center">
              <CarrierMark name={carrier.name} logoUrl={logoUrl(carrier.logo_path)} index={index} className="ring-1 ring-current/15" />
              <Heading level={3} color="inherit" className="type-title text-lg">
                {carrier.name}
              </Heading>
            </HStack>

            <p className="flex items-baseline gap-1.5">
              <Text color="inherit" className="type-title text-[2.5rem] leading-none tabular-nums">
                {money(carrier.display_price_cents)}
              </Text>
              <Text color="inherit" className="text-sm opacity-80">
                per number
              </Text>
            </p>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Fact label="Line">{carrier.line_type}</Fact>
              <Fact label="Valid for">{plural(carrier.validity_days, "day")}</Fact>
              <Fact label="Delivery" wide>
                {carrier.delivery_time}
              </Fact>
            </dl>

            <HStack gap={3} hAlign="between" vAlign="center" className="mt-auto border-t border-current/15 pt-4 text-sm font-semibold">
              <Text color="inherit" weight="semibold" className="inline-flex items-center gap-1.5 text-sm">
                <Glyph name="mapPin" size="sm" />
                You choose the area code
              </Text>
              <Glyph name="arrowRight" size="sm" className="transition-transform duration-200 group-hover:translate-x-0.5" />
            </HStack>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <VStack gap={0.5} className={cn(wide && "col-span-2")}>
      <dt>
        <Text color="inherit" className="text-xs opacity-75">
          {label}
        </Text>
      </dt>
      <dd>
        <Text color="inherit" weight="semibold" className="text-sm">
          {children}
        </Text>
      </dd>
    </VStack>
  )
}
