"use client"

import { useActionState, useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Link } from "@astryxdesign/core/Link"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { MinusIcon, PlusIcon } from "lucide-react"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { placeOrder, type OrderFormState } from "@/lib/actions/orders"
import { isAreaCode, stateOfAreaCode } from "@/lib/area-codes"
import { money, plural } from "@/lib/format"
import { stateTiles } from "@/lib/us-map"
import { cn } from "@/lib/utils"

export type OrderCarrier = {
  id: string
  slug: string
  name: string
  logoUrl: string | null
  priceCents: number
  validityDays: number
  deliveryTime: string
  lineType: string
}

const stateName = Object.fromEntries(stateTiles.map((t) => [t.code, t.name]))
const digits = (value: string, max: number) =>
  value.replace(/\D/g, "").slice(0, max)
const errorOf = (message?: string) =>
  message ? ({ type: "error", message } as const) : undefined

export function OrderForm({
  requestId,
  carriers,
  balanceCents,
  whatsapp,
  initialCarrier,
}: {
  requestId: string
  carriers: OrderCarrier[]
  balanceCents: number
  whatsapp: string
  initialCarrier?: string
}) {
  const [state, action] = useActionState<OrderFormState, FormData>(
    placeOrder,
    {}
  )
  const [carrierId, setCarrierId] = useState(
    carriers.find((c) => c.slug === initialCarrier)?.id ??
      (carriers.length === 1 ? carriers[0]!.id : "")
  )
  const [zip, setZip] = useState("")
  const [areaCode, setAreaCode] = useState("")
  const [quantity, setQuantity] = useState("10")

  const carrier = carriers.find((c) => c.id === carrierId)
  const qty = Number(quantity) || 0
  const total = carrier ? carrier.priceCents * qty : 0
  const after = balanceCents - total
  const short = after < 0
  const areaState = isAreaCode(areaCode) ? stateOfAreaCode[areaCode] : undefined
  const areaHint = areaState
    ? stateName[areaState]
    : areaCode.length === 3
      ? "Not a US area code"
      : "The numbers you want"
  const ready =
    !!carrier && zip.length === 5 && isAreaCode(areaCode) && qty >= 1 && !short
  const e = state.fieldErrors ?? {}

  return (
    <form
      action={action}
      noValidate
      className="grid gap-8 lg:grid-cols-12 lg:gap-10"
    >
      <input type="hidden" name="request_id" value={requestId} />
      <VStack gap={8} className="lg:col-span-7">
        {state.error && <FormAlert>{state.error}</FormAlert>}

        <VStack gap={1.5}>
          {/* With no card chosen the group submits nothing; an empty value gets the "Pick a carrier." message. */}
          {!carrierId && <input type="hidden" name="carrier_id" value="" />}
          <SelectableCardGroup
            label="Carrier"
            htmlName="carrier_id"
            value={carrierId || null}
            onChange={(v: string) => setCarrierId(v)}
            controlClassName="grid gap-2 sm:grid-cols-2"
          >
            {carriers.map((c, index) => (
              <SelectableCard
                key={c.id}
                value={c.id}
                label={`${c.name}, ${money(c.priceCents)} each`}
                padding={3}
              >
                <HStack gap={3} align="center">
                  <CarrierMark
                    name={c.name}
                    slug={c.slug}
                    logoUrl={c.logoUrl}
                    index={index}
                  />
                  <VStack gap={0.5} className="min-w-0 flex-1">
                    <Text weight="semibold" maxLines={1}>
                      {c.name}
                    </Text>
                    <Text type="supporting">
                      {plural(c.validityDays, "day")} valid,{" "}
                      {c.deliveryTime.toLowerCase()}
                    </Text>
                  </VStack>
                  <Text weight="semibold" size="sm" className="num">
                    {money(c.priceCents)}
                  </Text>
                </HStack>
              </SelectableCard>
            ))}
          </SelectableCardGroup>
          {e.carrier_id && (
            <Text
              type="supporting"
              color="inherit"
              as="p"
              role="alert"
              className="text-danger-ink"
            >
              {e.carrier_id}
            </Text>
          )}
        </VStack>

        <div className="grid gap-6 sm:grid-cols-3 sm:items-start">
          <TextInput
            label="Zip code"
            htmlName="zip"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="60614"
            value={zip}
            onChange={(v) => setZip(digits(v, 5))}
            status={errorOf(e.zip)}
            containerClassName="num-field"
          />
          <VStack gap={1}>
            <TextInput
              label="Area code"
              htmlName="area_code"
              inputMode="numeric"
              autoComplete="off"
              placeholder="312"
              value={areaCode}
              onChange={(v) => setAreaCode(digits(v, 3))}
              status={errorOf(e.area_code)}
              containerClassName="num-field"
            />
            <Text type="supporting" as="p" aria-live="polite">
              {areaHint}
            </Text>
          </VStack>
          <VStack gap={1}>
            <HStack gap={0} align="end">
              <Button
                label="One less"
                isIconOnly
                icon={<Icon icon={MinusIcon} />}
                onClick={() => setQuantity(String(Math.max(1, qty - 1)))}
              />
              <TextInput
                label="Quantity"
                htmlName="quantity"
                inputMode="numeric"
                autoComplete="off"
                value={quantity}
                onChange={(v) => setQuantity(digits(v, 6))}
                status={e.quantity ? { type: "error" } : undefined}
                containerClassName="num-field min-w-0 flex-1 px-1 text-center [&_input]:text-center"
              />
              <Button
                label="One more"
                isIconOnly
                icon={<Icon icon={PlusIcon} />}
                onClick={() => setQuantity(String(qty + 1))}
              />
            </HStack>
            {e.quantity && (
              <Text
                type="supporting"
                color="inherit"
                as="p"
                role="alert"
                className="text-danger-ink"
              >
                {e.quantity}
              </Text>
            )}
          </VStack>
        </div>
        <Text type="supporting" as="p">
          If the area code isn&apos;t available, those numbers are refunded to
          your wallet straight away.
        </Text>
      </VStack>

      <aside className="lg:col-span-5">
        <Card className="lg:sticky lg:top-24">
          <VStack gap={5}>
            <Heading level={2}>Summary</Heading>
            <dl className="flex flex-col gap-2.5">
              <Row label="Carrier">
                {carrier?.name ?? <Text color="secondary">Not picked</Text>}
              </Row>
              <Row label="Price per number" mono>
                {carrier ? money(carrier.priceCents) : "-"}
              </Row>
              <Row label="Quantity" mono>
                {qty || "-"}
              </Row>
              <Divider />
              <Row label="Total" mono strong>
                {money(total)}
              </Row>
              <Row label="Balance now" mono>
                {money(balanceCents)}
              </Row>
              <Row label="Balance after" mono danger={short}>
                {money(after)}
              </Row>
            </dl>

            {short ? (
              <VStack gap={3} hAlign="start">
                <FormAlert>
                  Your balance is {money(-after)} short for this order. Lower
                  the quantity, or contact us to add funds.
                </FormAlert>
                <WhatsAppButton
                  number={whatsapp}
                  message="Hi, I'd like to add funds to my Portflow wallet."
                />
              </VStack>
            ) : (
              <SubmitButton
                size="lg"
                width="100%"
                disabled={!ready}
                pendingLabel="Placing order"
              >
                {carrier && qty
                  ? `Place order for ${money(total)}`
                  : "Place order"}
              </SubmitButton>
            )}
            <Text type="supporting" as="p">
              The total is taken from your wallet when you place the order. See{" "}
              <Link href="/refund-policy" weight="medium" type="inherit">
                refunds
              </Link>
              .
            </Text>
          </VStack>
        </Card>
      </aside>
    </form>
  )
}

function Row({
  label,
  children,
  mono,
  strong,
  danger,
}: {
  label: string
  children: React.ReactNode
  mono?: boolean
  strong?: boolean
  danger?: boolean
}) {
  return (
    <HStack gap={4} justify="between" className="items-baseline">
      <dt>
        <Text
          color={strong ? "primary" : "secondary"}
          weight={strong ? "semibold" : undefined}
        >
          {label}
        </Text>
      </dt>
      <dd>
        <Text
          weight={strong ? "semibold" : "medium"}
          size={strong ? "lg" : undefined}
          color={danger ? "inherit" : "primary"}
          className={cn(mono && "num", danger && "text-danger-ink")}
        >
          {children}
        </Text>
      </dd>
    </HStack>
  )
}
