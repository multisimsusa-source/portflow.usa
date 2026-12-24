"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Grid } from "@astryxdesign/core/Grid"
import { Link } from "@astryxdesign/core/Link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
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
    async (previous, form) => {
      try {
        return await placeOrder(previous, form)
      } catch (error) {
        // A dropped connection: the request id stays the same, so placing it again can never
        // charge twice. Anything else (the redirect to the new order) carries on as normal.
        if (error instanceof TypeError || !navigator.onLine)
          return {
            error:
              "The connection dropped before Portflow answered. Place the order again: if the first one went through, you are taken to it and charged once.",
          }
        throw error
      }
    },
    {}
  )
  const formRef = useRef<HTMLFormElement>(null)
  // After a refused submit, focus goes where the fix is: the first field with a problem, or
  // the message for the whole form.
  useEffect(() => {
    const form = formRef.current
    if (!form || (!state.error && !state.fieldErrors)) return
    const first = ["carrier_id", "zip", "area_code", "quantity"].find((f) => state.fieldErrors?.[f])
    const target = first
      ? first === "carrier_id"
        ? form.querySelector<HTMLElement>("input[type=radio]")
        : form.querySelector<HTMLElement>(`[name=${first}]`)
      : form.querySelector<HTMLElement>("[data-form-alert]")
    target?.focus()
  }, [state])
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
      : "3-digit US area code"
  const zipHint =
    zip.length === 0
      ? "5-digit US zip code"
      : zip.length < 5
        ? `${5 - zip.length} more ${5 - zip.length === 1 ? "digit" : "digits"}`
        : "Zip code entered"
  // What still stands between the dealer and the button, in form order.
  const missing = [
    !carrier && "pick a carrier",
    zip.length !== 5 && "enter a 5-digit zip code",
    !isAreaCode(areaCode) && "enter a 3-digit area code",
    qty < 1 && "enter a quantity",
  ].filter((m): m is string => !!m)
  const ready = missing.length === 0 && !short
  // A field's error clears as soon as it is edited; the next submit checks it again.
  const [edited, setEdited] = useState<{ for: OrderFormState; fields: Set<string> }>({ for: state, fields: new Set() })
  if (edited.for !== state) setEdited({ for: state, fields: new Set() })
  const touch = (field: string) =>
    !edited.fields.has(field) && setEdited((x) => ({ ...x, fields: new Set(x.fields).add(field) }))
  const e = Object.fromEntries(Object.entries(state.fieldErrors ?? {}).filter(([k]) => !edited.fields.has(k)))

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="grid gap-8 lg:grid-cols-12 lg:gap-10"
    >
      <input type="hidden" name="request_id" value={requestId} />
      <VStack gap={8} className="lg:col-span-7">
        {state.error && (
          <VStack data-form-alert tabIndex={-1} className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <FormAlert>{state.error}</FormAlert>
          </VStack>
        )}

        <VStack gap={1.5}>
          {/* With no card chosen the group submits nothing; an empty value gets the "Pick a carrier." message. */}
          {!carrierId && <input type="hidden" name="carrier_id" value="" />}
          <SelectableCardGroup
            label="Carrier"
            htmlName="carrier_id"
            value={carrierId || null}
            onChange={(v: string) => {
              setCarrierId(v)
              touch("carrier_id")
            }}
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
                      Valid for {plural(c.validityDays, "day")},{" "}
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
              className="motion-enter text-danger-ink"
            >
              {e.carrier_id}
            </Text>
          )}
        </VStack>

        <Grid columns={{ minWidth: 160, max: 3 }} gap={6} align="start">
          <VStack gap={1}>
            <TextInput
              label="Zip code"
              htmlName="zip"
              inputMode="numeric"
              autoComplete="postal-code"
              value={zip}
              onChange={(v) => {
                setZip(digits(v, 5))
                touch("zip")
              }}
              status={errorOf(e.zip)}
              containerClassName="num-field"
            />
            <Text type="supporting" as="p" aria-live="polite">
              {zipHint}
            </Text>
          </VStack>
          <VStack gap={1}>
            <TextInput
              label="Area code"
              htmlName="area_code"
              inputMode="numeric"
              autoComplete="off"
              value={areaCode}
              onChange={(v) => {
                setAreaCode(digits(v, 3))
                touch("area_code")
              }}
              status={errorOf(e.area_code)}
              containerClassName="num-field"
            />
            <Text type="supporting" as="p" aria-live="polite">
              {areaHint}
            </Text>
          </VStack>
          <VStack gap={1.5}>
            {/* The input keeps the accessible label; this one sits over the whole stepper. */}
            <Text weight="semibold" size="sm" aria-hidden>
              Quantity
            </Text>
            <HStack gap={1} align="center">
              <Button
                label="Remove one"
                isIconOnly
                icon={<Icon icon={MinusIcon} />}
                isDisabled={qty <= 1}
                onClick={() => {
                  setQuantity(String(Math.max(1, qty - 1)))
                  touch("quantity")
                }}
              />
              <TextInput
                label="Quantity"
                isLabelHidden
                htmlName="quantity"
                inputMode="numeric"
                autoComplete="off"
                value={quantity}
                onChange={(v) => {
                  setQuantity(digits(v, 6))
                  touch("quantity")
                }}
                status={e.quantity ? { type: "error" } : undefined}
                containerClassName="num-field num-center min-w-0 flex-1"
              />
              <Button
                label="Add one"
                isIconOnly
                icon={<Icon icon={PlusIcon} />}
                onClick={() => {
                  setQuantity(String(qty + 1))
                  touch("quantity")
                }}
              />
            </HStack>
            {e.quantity && (
              <Text
                type="supporting"
                color="inherit"
                as="p"
                role="alert"
                className="motion-enter text-danger-ink"
              >
                {e.quantity}
              </Text>
            )}
          </VStack>
        </Grid>
        <Text type="supporting" as="p">
          Numbers that can&apos;t be delivered in this area code are refunded to
          your wallet.
        </Text>
      </VStack>

      <VStack as="aside" className="lg:col-span-5">
        <Card className="lg:sticky lg:top-24">
          <VStack gap={5}>
            <Heading level={2}>Summary</Heading>
            <MetadataList label={{ width: "9rem" }}>
              <Row label="Carrier">
                {carrier?.name ?? <Text color="secondary">Not selected</Text>}
              </Row>
              <Row label="Price per number" mono>
                {carrier ? money(carrier.priceCents) : "-"}
              </Row>
              <Row label="Quantity" mono>
                {qty || "-"}
              </Row>
            </MetadataList>
            <Divider />
            <MetadataList label={{ width: "9rem" }}>
              <Row label="Total" mono strong>
                {money(total)}
              </Row>
              <Row label="Balance now" mono>
                {money(balanceCents)}
              </Row>
              <Row label="Balance after" mono danger={short}>
                {money(after)}
              </Row>
            </MetadataList>

            {short ? (
              <VStack gap={3} hAlign="start">
                <FormAlert>
                  Your balance is {money(-after)} short for this order. Lower
                  the quantity or add funds.
                </FormAlert>
                <WhatsAppButton
                  number={whatsapp}
                  message="Hi, I'd like to add funds to my Portflow wallet."
                />
              </VStack>
            ) : (
              <VStack gap={2}>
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
                {!ready && (
                  <Text type="supporting" as="p" aria-live="polite">
                    To place the order, {listOf(missing)}.
                  </Text>
                )}
              </VStack>
            )}
            <Text type="supporting" as="p">
              The total is charged to your wallet when you place the order.{" "}
              <Link href="/refund-policy" weight="medium" type="inherit">
                Refund policy
              </Link>
            </Text>
          </VStack>
        </Card>
      </VStack>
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
    <MetadataListItem label={label}>
      <Text
        display="block"
        weight={strong ? "semibold" : "medium"}
        size={strong ? "lg" : undefined}
        color={danger ? "inherit" : "primary"}
        className={cn("text-right", mono && "num", danger && "text-danger-ink")}
      >
        {children}
      </Text>
    </MetadataListItem>
  )
}

/** "a", "a and b", "a, b and c". */
function listOf(items: string[]) {
  if (items.length <= 1) return items[0] ?? ""
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}
