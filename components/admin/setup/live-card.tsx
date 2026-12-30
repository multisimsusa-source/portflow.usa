import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Face } from "@/components/admin/setup/face"
import { CarrierMark, carrierSlug } from "@/components/patterns/carrier-mark"

/**
 * The carrier as the form describes it, redrawn as it is typed: its own colour, logo, price and
 * terms. A picture of the fields beside it, so screen readers skip it.
 */
export function CarrierPreview({
  name,
  slug,
  logoUrl,
  lineType,
  price,
  days,
  delivery,
}: {
  name: string
  slug?: string
  logoUrl?: string | null
  lineType: string
  price: string
  days: string
  delivery: string
}) {
  const own = slug || carrierSlug(name)
  return (
    <div aria-hidden className="setup-tilt">
      <VStack justify="between" gap={8} data-carrier={own} className="surface-carrier setup-ticket">
        <HStack gap={3} justify="between" align="start">
          <CarrierMark name={name || "New"} slug={own} logoUrl={logoUrl ?? null} index={1} size="lg" />
          <Text color="inherit" className="num">
            {days || "0"} days
          </Text>
        </HStack>
        <VStack gap={1}>
          <span className="setup-ticket-name wrap-anywhere">{name || "New carrier"}</span>
          <Text color="inherit">{lineType}</Text>
        </VStack>
        <VStack gap={2}>
          <span className="figure setup-ticket-price">${price || "0.00"}</span>
          <Text color="inherit">{delivery}</Text>
        </VStack>
      </VStack>
    </div>
  )
}

/** The dealer as the form describes them: a face, a name and how to reach them. */
export function DealerPreview({ business, contact, email, phone }: { business: string; contact: string; email?: string; phone: string }) {
  return (
    <div aria-hidden className="setup-tilt">
      <VStack justify="between" gap={8} className="surface-navy setup-plate setup-ticket">
        <Face name={business} size="xl" />
        <VStack gap={2}>
          <span className="setup-ticket-name wrap-anywhere">{business || "New dealer"}</span>
          {contact && <Text className="wrap-anywhere">{contact}</Text>}
          {email && (
            <Text color="secondary" className="wrap-anywhere">
              {email}
            </Text>
          )}
          {phone && (
            <Text color="secondary" className="num wrap-anywhere">
              {phone}
            </Text>
          )}
        </VStack>
      </VStack>
    </div>
  )
}

/** A PIN drawn as its boxes: filled up to the shortest length, outlined up to the longest. */
export function PinGauge({ min, max }: { min: string; max: string }) {
  const low = Math.min(12, Math.max(0, parseInt(min, 10) || 0))
  const high = Math.min(12, Math.max(low, parseInt(max, 10) || 0))
  return (
    <HStack aria-hidden gap={1.5}>
      {Array.from({ length: high }, (_, i) => (
        <span key={i} data-filled={i < low || undefined} className="setup-pin" />
      ))}
    </HStack>
  )
}
