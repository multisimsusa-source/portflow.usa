"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { NumberInput } from "@astryxdesign/core/NumberInput"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { MessageCircleIcon } from "lucide-react"

import { money, plural } from "@/lib/format"
import { whatsappLink } from "@/lib/site"

/**
 * The carrier page's price card: display price and a quick estimate
 * (area code and quantity). Nothing is ordered here; dealers order and pay in the portal.
 */
export function PriceCard({
  carrierName,
  priceCents,
  whatsapp,
}: {
  carrierName: string
  priceCents: number
  whatsapp: string
}) {
  const [areaCode, setAreaCode] = useState("")
  const [quantity, setQuantity] = useState(10)

  const qty = Math.max(1, Math.floor(quantity || 1))
  const hasAreaCode = areaCode.length === 3
  const message = `Hi, I'd like ${plural(qty, `${carrierName} port number`)}${hasAreaCode ? ` in area code ${areaCode}` : ""}.`
  const chat = whatsappLink(whatsapp, message)

  return (
    <Card padding={0} className="overflow-hidden rounded-xl">
      <VStack gap={6} className="p-5 sm:p-7">
        <VStack gap={1}>
          <Text type="supporting">Standard price</Text>
          <HStack gap={2} vAlign="end">
            <Text className="num text-5xl leading-none font-semibold">
              {money(priceCents)}
            </Text>
            <Text color="secondary">per number</Text>
          </HStack>
        </VStack>
      </VStack>

      <Divider />

      <VStack gap={5} className="p-5 sm:p-7">
        <VStack gap={1}>
          <Text weight="semibold">Estimate an order</Text>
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
          className="rounded-lg bg-muted px-4 py-3"
          aria-live="polite"
        >
          <Text type="supporting" className="num">
            {qty.toLocaleString("en-US")} × {money(priceCents)}
            {hasAreaCode ? `, area code ${areaCode}` : ""}
          </Text>
          <Text className="num text-2xl font-semibold">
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
    </Card>
  )
}
