"use client"

import { useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { NumberInput } from "@astryxdesign/core/NumberInput"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { MessageCircleIcon } from "lucide-react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"

import { money, plural } from "@/lib/format"
import { whatsappLink } from "@/lib/site"

gsap.registerPlugin(useGSAP)

/**
 * The carrier page's price card: the display price printed on a SIM and a quick estimate
 * (area code and quantity). Nothing is ordered here; dealers order and pay in the portal.
 */
export function PriceCard({
  carrierName,
  carrierSlug,
  priceCents,
  whatsapp,
  mark,
}: {
  /** Picks the colour of the price header. */
  carrierSlug: string
  carrierName: string
  priceCents: number
  whatsapp: string
  /** The carrier's logo, printed on the SIM. */
  mark: React.ReactNode
}) {
  // The home page's carrier cards and area code panel link here with ?area=312.
  const fromLink = useSearchParams().get("area") ?? ""
  const [areaCode, setAreaCode] = useState(/^\d{3}$/.test(fromLink) ? fromLink : "")
  const [quantity, setQuantity] = useState(1)

  const qty = Math.max(1, Math.floor(quantity || 1))
  const hasAreaCode = areaCode.length === 3
  const message = `Hi, I'd like ${plural(qty, `${carrierName} port number`)}${hasAreaCode ? ` in area code ${areaCode}` : ""}.`
  const chat = whatsappLink(whatsapp, message)

  return (
    <PriceTilt>
      <div data-carrier={carrierSlug} className="grid grid-cols-1 md:grid-cols-2 md:items-center lg:block">
        <div className="in-cp-tilt relative z-10 -mx-1 md:-mr-6 lg:mr-6 lg:-ml-8">
          <div data-tilt>
            <div className="in-cp-sim-shadow">
              <div className="in-cp-sim px-6 pt-6 pb-9 sm:px-8 sm:pt-7">
                <HStack gap={4} vAlign="center" className="pb-6">
                  <span aria-hidden className="in-cp-chip shrink-0" />
                  {mark}
                </HStack>
                <Text as="p" type="supporting" className="block">Standard price</Text>
                <Text as="p" className="figure in-cp-sim-price block pt-1">{money(priceCents)}</Text>
                <Text as="p" weight="semibold" className="block pt-3 text-lg">per number</Text>
              </div>
            </div>
          </div>
        </div>

      <VStack gap={5} className="in-cp-estimate -mt-10 rounded-3xl p-6 pt-16 md:mt-0 md:p-8 md:pl-14 lg:-mt-10 lg:p-7 lg:pt-14">
        <VStack gap={1}>
          <Text weight="semibold" className="text-lg">Estimate an order</Text>
          <Text type="supporting">
            At the standard price. Dealers order and pay in the portal.
          </Text>
        </VStack>

        <HStack gap={3} vAlign="start">
          <TextInput
            label="Area code"
            value={areaCode}
            onChange={(value) =>
              setAreaCode(value.replace(/\D/g, "").slice(0, 3))
            }
            inputMode="numeric"
            autoComplete="off"
            placeholder="212"
            width="7rem"
            containerClassName="num-field shrink-0"
          />
          <NumberInput
            label="Quantity"
            value={quantity}
            onChange={setQuantity}
            min={1}
            isIntegerOnly
            hasNumberSteppers
            width="100%"
            containerClassName="num-field min-w-0 flex-1"
          />
        </HStack>

        <HStack
          gap={4}
          justify="between"
          vAlign="end"
          wrap="wrap"
          className="border-t pt-4"
          aria-live="polite"
        >
          <Text type="supporting" className="num">
            {qty.toLocaleString("en-US")} × {money(priceCents)}
            {hasAreaCode ? `, area code ${areaCode}` : ""}
          </Text>
          <Text className="figure ml-auto text-5xl">
            {money(qty * priceCents)}
          </Text>
        </HStack>

        <VStack gap={3}>
          <Button
            href="/request-access"
            variant="primary"
            size="lg"
            width="100%"
            label="Become a dealer"
          />
          <Button
            href={chat ?? "/contact"}
            target={chat ? "_blank" : undefined}
            rel={chat ? "noopener noreferrer" : undefined}
            variant="secondary"
            size="lg"
            width="100%"
            icon={<Icon icon={MessageCircleIcon} size="sm" />}
            label={chat ? "Chat on WhatsApp" : "Contact us"}
          />
        </VStack>
      </VStack>
      </div>
    </PriceTilt>
  )
}

/** The SIM turns a few degrees towards a mouse anywhere over the card. GSAP owns its transform. */
function PriceTilt({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const el = root.current!
        const sim = el.querySelector("[data-tilt]")
        const to = { duration: 0.8, ease: "power3.out" }
        const turnX = gsap.quickTo(sim, "rotationX", to)
        const turnY = gsap.quickTo(sim, "rotationY", to)
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect()
          turnY(((e.clientX - r.left) / r.width - 0.5) * 22)
          turnX((0.5 - (e.clientY - r.top) / r.height) * 16)
        }
        const leave = () => {
          turnX(0)
          turnY(0)
        }
        el.addEventListener("pointermove", move, { passive: true })
        el.addEventListener("pointerleave", leave)
        return () => {
          el.removeEventListener("pointermove", move)
          el.removeEventListener("pointerleave", leave)
        }
      })
      return () => mm.revert()
    },
    { scope: root }
  )
  return <div ref={root}>{children}</div>
}
