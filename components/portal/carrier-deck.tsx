import NextLink from "next/link"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { FitFigure } from "@/components/portal/bento"
import { plural } from "@/lib/format"
import { cn } from "@/lib/utils"

type DeckCarrier = { id: string; slug: string; name: string; logoUrl: string | null; priceCents: number; validityDays: number }

/**
 * The dealer's carriers as a deck of cards, each overlapping the one before: pointing at one
 * lifts it and slides the rest aside. On phones the deck stands upright, like cards in a wallet.
 * Each card starts an order with its carrier.
 */
export function CarrierDeck({ carriers }: { carriers: DeckCarrier[] }) {
  return (
    <VStack className={cn("portal-deck", carriers.length > 5 && "portal-deck-many")}>
      {carriers.map((c, i) => (
        <NextLink
          key={c.id}
          href={`/portal/new?carrier=${c.slug}`}
          data-carrier={c.slug}
          style={{ "--at": i } as React.CSSProperties}
          className="surface-carrier portal-deck-card focus-visible:outline-2 focus-visible:-outline-offset-6 focus-visible:outline-ring"
        >
          <HStack as="span" justify="between" align="start" gap={3} className="portal-deck-logo">
            <CarrierMark name={c.name} slug={c.slug} logoUrl={c.logoUrl} index={i} />
            <span className="portal-deck-go max-sm:hidden">
              <Glyph name="arrowRight" color="inherit" />
            </span>
          </HStack>
          <VStack as="span" gap={0} className="portal-deck-name">
            <Text weight="semibold" color="inherit" maxLines={1}>
              {c.name}
            </Text>
            <Text type="supporting" color="inherit">
              Valid for {plural(c.validityDays, "day")}
            </Text>
          </VStack>
          <FitFigure cents={c.priceCents} isStill className="portal-deck-price" />
        </NextLink>
      ))}
    </VStack>
  )
}
