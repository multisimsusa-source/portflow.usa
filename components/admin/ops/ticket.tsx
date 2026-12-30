import { Text } from "@astryxdesign/core/Text"
import { HStack } from "@astryxdesign/core/HStack"

import { CarrierMark, carrierSlug } from "@/components/patterns/carrier-mark"
import { Elapsed } from "@/components/patterns/elapsed"
import { cn } from "@/lib/utils"

/**
 * An order to fill, as a ticket in its carrier's colour. What an agent looks up first is the
 * area code, so it is the largest thing on it. The queue's next order and the fill screen share
 * it, so the ticket you open is the ticket you work on. No prices.
 */
export function TicketSurface({ carrier, className, children, ...props }: { carrier: string } & React.ComponentProps<"section">) {
  return (
    <section data-carrier={carrierSlug(carrier)} className={cn("ops-ticket surface-carrier", className)} {...props}>
      {children}
    </section>
  )
}

export function TicketCode({ carrier, areaCode, zip }: { carrier: string; areaCode: string; zip: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <HStack gap={3} align="center" wrap="wrap">
        <CarrierMark name={carrier} slug={carrierSlug(carrier)} logoUrl={null} index={0} />
        <Text size="lg" weight="semibold">
          {carrier}
        </Text>
      </HStack>
      <div className="ops-fit">
        <span className="sr-only">Area code </span>
        <span className="figure ops-fit-figure ops-code block">{areaCode}</span>
      </div>
      <HStack gap={5} align="center" wrap="wrap">
        <Text size="lg" weight="semibold" aria-hidden>
          Area code
        </Text>
        <Text size="lg">
          Zip{" "}
          <Text type="inherit" weight="bold" className="num">
            {zip}
          </Text>
        </Text>
      </HStack>
    </div>
  )
}

export function WaitChip({ since, now }: { since: string; now: number }) {
  return (
    <span className="ops-wait">
      <Elapsed since={since} now={now} />
    </span>
  )
}
