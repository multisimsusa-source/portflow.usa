"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"

import { CarrierMark, CarrierName } from "@/components/patterns/carrier-mark"
import { Glyph, type GlyphName } from "@/components/patterns/glyph"
import { SimChip } from "@/components/site/hero/sim-chip"
import { Tilt } from "@/components/site/hero/tilt"
import { checkAreaCode } from "@/lib/area-codes"
import { money, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

export type TileCarrier = {
  slug: string
  name: string
  logoUrl: string | null
  lineType: string
  validityDays: number
  deliveryTime: string
  priceCents: number
}

/**
 * One carrier as a SIM card in its own colour, with the logo's 45 degree cut, a metal contact and a
 * real edge: logo, price per number, line type, validity and delivery, then an area code and the way to its page, which opens with that code filled in.
 */
export function CarrierTile({ carrier, index }: { carrier: TileCarrier; index: number }) {
  const router = useRouter()
  const [code, setCode] = useState("")
  const check = checkAreaCode(code)
  const isValid = check.status === "valid"
  const href = `/carriers/${carrier.slug}${isValid ? `?area=${code}` : ""}`

  const price = money(carrier.priceCents)

  return (
    <article data-carrier={carrier.slug} className="surface-carrier hh-sim">
      <Tilt area=".hh-slot" max={4} className="h-full">
        <span aria-hidden className="hh-sim-edge" />
        <span aria-hidden className="hh-sim-face" />
        <div className="hh-sim-body">
          <div className="hh-sim-head">
            <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={index} size="lg" className="hh-sim-logo rounded-2xl border-0" />
            <SimChip className="hh-sim-contact" />
          </div>

          <div className="hh-sim-price">
            <Heading level={3} className="heading-block">
              <CarrierName name={carrier.name} />
            </Heading>
            {/* Sized by its own length, so a longer price still fits the card. */}
            <div className="hh-sim-figure" style={{ "--len": price.length } as React.CSSProperties}>
              <Text className="figure hh-sim-amount">{price}</Text>
              <Text weight="semibold" className="text-lg md:text-xl">
                per number
              </Text>
            </div>
          </div>

          <ul className="hh-sim-terms">
            <Term icon="phone">{carrier.lineType}</Term>
            <Term icon="calendar">{`Valid ${plural(carrier.validityDays, "day")}`}</Term>
            <Term icon="zap">{carrier.deliveryTime}</Term>
          </ul>

          <form
            className="hh-sim-form"
            onSubmit={(event) => {
              event.preventDefault()
              router.push(href)
            }}
          >
            <TextInput
              label={`${carrier.name} area code`}
              isLabelHidden
              placeholder="Area code"
              value={code}
              onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 3))}
              inputMode="numeric"
              autoComplete="off"
              size="lg"
              width="100%"
              containerClassName={cn("hh-sim-code", code && "hh-sim-code-typed")}
            />
            <Button
              href={href}
              variant="secondary"
              size="lg"
              width="100%"
              label={isValid ? `Get ${code} on ${carrier.name}` : `Get ${carrier.name} numbers`}
            />
            <Text as="p" aria-live="polite" className="hh-sim-hint">
              {code.length === 3 ? check.message : "Choose any US area code."}
            </Text>
          </form>
        </div>
      </Tilt>
    </article>
  )
}

function Term({ icon, children }: { icon: GlyphName; children: string }) {
  return (
    <li>
      <HStack as="span" gap={2} vAlign="center">
        <Glyph name={icon} size="sm" />
        <Text weight="medium">{children}</Text>
      </HStack>
    </li>
  )
}
