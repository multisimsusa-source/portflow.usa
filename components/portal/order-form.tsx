"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Link } from "@astryxdesign/core/Link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { SelectableCardGroup } from "@astryxdesign/core/SelectableCardGroup"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { CircleCheckIcon, MinusIcon, PlusIcon } from "lucide-react"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { FitFigure } from "@/components/portal/bento"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { placeOrder, type OrderFormState } from "@/lib/actions/orders"
import { checkAreaCode } from "@/lib/area-codes"
import { money, plural } from "@/lib/format"
import { MAX_ORDER_QUANTITY } from "@/lib/limits"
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

const digits = (value: string, max: number) =>
  value.replace(/\D/g, "").slice(0, max)
const errorOf = (message?: string) =>
  message ? ({ type: "error", message } as const) : undefined

export function OrderForm({
  requestId,
  carriers: listed,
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
  // The server's id seeds the key once; a router.refresh() re-renders with a new prop that must
  // not change it, or a retry after a dropped connection would place a second order. Success
  // navigates to the order, and the next visit to this page brings a fresh id.
  const [rid] = useState(requestId)
  // A price the server reported as changed since this page loaded, by carrier id. The cards,
  // the summary and the next submit all use it, so the dealer confirms the price they now see.
  const [repriced, setRepriced] = useState<Record<string, number>>({})
  const carriers = listed.map((c) =>
    repriced[c.id] === undefined ? c : { ...c, priceCents: repriced[c.id]! }
  )
  const [state, action] = useActionState<OrderFormState, FormData>(
    async (previous, form) => {
      try {
        const result = await placeOrder(previous, form)
        const changed = result.priceChanged
        if (changed)
          setRepriced((r) => ({ ...r, [changed.carrierId]: changed.unitCents }))
        return result
      } catch (error) {
        // A dropped connection: the request id stays the same, so placing it again can never
        // charge twice. Anything else (the redirect to the new order) carries on as normal.
        if (error instanceof TypeError || !navigator.onLine)
          return {
            error:
              "The connection dropped before PortFlow USA answered. Place the order again: if the first one went through, you are taken to it and charged once.",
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
    const first = ["carrier_id", "zip", "area_code", "quantity"].find(
      (f) => state.fieldErrors?.[f]
    )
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
  // The carrier before this one: its colour stays under the summary while the new one runs in.
  const [previousSlug, setPreviousSlug] = useState<string>()
  const [zip, setZip] = useState("")
  const [areaCode, setAreaCode] = useState("")
  const [quantity, setQuantity] = useState("1")

  const carrier = carriers.find((c) => c.id === carrierId)
  const qty = Number(quantity) || 0
  const total = carrier ? carrier.priceCents * qty : 0
  const after = balanceCents - total
  const short = after < 0
  // Field problems read as errors (the field's error status, danger ink) once the field has
  // been left or its length is complete; while the dealer is still typing, the hint just counts.
  const [left, setLeft] = useState<Set<string>>(new Set())
  const leave = (field: string) =>
    !left.has(field) && setLeft((x) => new Set(x).add(field))
  // The same check and words as the home page's area code map.
  const area = checkAreaCode(areaCode)
  const areaValid = area.status === "valid"
  const areaProblem =
    area.status === "invalid"
      ? area.message
      : area.status === "incomplete" &&
          areaCode.length > 0 &&
          left.has("area_code")
        ? "Enter all 3 digits"
        : undefined
  const areaHint =
    area.status === "valid"
      ? (area.place ?? "US area code")
      : "3-digit US area code"
  const zipProblem =
    zip.length > 0 && zip.length < 5 && left.has("zip")
      ? "Enter all 5 digits"
      : undefined
  const zipHint =
    zip.length > 0 && zip.length < 5
      ? `${5 - zip.length} more ${5 - zip.length === 1 ? "digit" : "digits"}`
      : "5-digit US zip code"
  // What still stands between the dealer and the button, in form order.
  const missing = [
    !carrier && "pick a carrier",
    zip.length !== 5 && "enter a 5-digit zip code",
    !areaValid && "enter a US area code",
    qty < 1 && "enter a quantity",
    qty > MAX_ORDER_QUANTITY &&
      `lower the quantity (up to ${MAX_ORDER_QUANTITY.toLocaleString("en-US")} numbers per order)`,
  ].filter((m): m is string => !!m)
  const ready = missing.length === 0 && !short
  // A field's error clears as soon as it is edited; the next submit checks it again.
  const [edited, setEdited] = useState<{
    for: OrderFormState
    fields: Set<string>
  }>({ for: state, fields: new Set() })
  if (edited.for !== state) setEdited({ for: state, fields: new Set() })
  const touch = (field: string) =>
    !edited.fields.has(field) &&
    setEdited((x) => ({ ...x, fields: new Set(x.fields).add(field) }))
  const e = Object.fromEntries(
    Object.entries(state.fieldErrors ?? {}).filter(
      ([k]) => !edited.fields.has(k)
    )
  )

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="portal-order grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
    >
      <input type="hidden" name="request_id" value={rid} />
      {carrier && <input type="hidden" name="unit_cents" value={carrier.priceCents} />}
      <VStack gap={8} className="min-w-0 lg:col-span-7">
        {state.error && (
          <VStack
            data-form-alert
            tabIndex={-1}
            className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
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
              setPreviousSlug(carrier?.slug)
              setCarrierId(v)
              touch("carrier_id")
            }}
            controlClassName={cn("portal-plugs", carrierId && "portal-plugs-chosen")}
          >
            {carriers.map((c, index) => (
              <SelectableCard
                key={c.id}
                value={c.id}
                label={`${c.name}, ${money(c.priceCents)} each`}
                // The hidden radio sits at the padding edge: it must stay inside the rounded corner,
                // or a click aimed at the radio itself misses the card.
                padding={4}
                data-carrier={c.slug}
                className="surface-carrier portal-plug"
              >
                <VStack className="portal-plug-row">
                  <CarrierMark name={c.name} slug={c.slug} logoUrl={c.logoUrl} index={index} className="portal-plug-logo" />
                  <Text weight="bold" size="lg" color="inherit" maxLines={1} className="portal-plug-name">
                    {c.name}
                  </Text>
                  {/* The ring says it is chosen; the tick says so without colour. */}
                  {c.id === carrierId && (
                    <HStack as="span" className="portal-plug-tick">
                      <Icon icon={CircleCheckIcon} color="inherit" className="motion-enter" />
                    </HStack>
                  )}
                  <Text type="supporting" color="inherit" className="portal-plug-note">
                    Valid for {plural(c.validityDays, "day")}, {c.deliveryTime.toLowerCase()}
                  </Text>
                  <span className="figure portal-plug-price">{money(c.priceCents)}</span>
                </VStack>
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

        <VStack className="panel portal-dial">
          <VStack gap={1} className="portal-dial-zip">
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
              onBlur={() => leave("zip")}
              status={errorOf(e.zip ?? zipProblem)}
              containerClassName="num-field portal-big-field"
            />
            {!(e.zip ?? zipProblem) && (
              <Text type="supporting" as="p" aria-live="polite">
                {zipHint}
              </Text>
            )}
          </VStack>
          <VStack gap={1} className="portal-dial-area">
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
              onBlur={() => leave("area_code")}
              status={errorOf(e.area_code ?? areaProblem)}
              containerClassName="num-field portal-big-field"
            />
            {!(e.area_code ?? areaProblem) && (
              <Text
                type="supporting"
                as="p"
                aria-live="polite"
                color={areaValid ? "inherit" : "secondary"}
                weight={areaValid ? "semibold" : undefined}
                className={cn(areaValid && "text-success-ink")}
              >
                {areaHint}
              </Text>
            )}
          </VStack>
          <VStack gap={1} className="portal-dial-quantity">
            {/* The input keeps the accessible label; this one sits over the whole stepper. */}
            <Text weight="semibold" size="sm" aria-hidden>
              Quantity
            </Text>
            <HStack gap={3} align="center" className="portal-stepper">
              <Button
                label="Remove one"
                size="lg"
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
                  setQuantity(digits(v, String(MAX_ORDER_QUANTITY).length))
                  touch("quantity")
                }}
                status={e.quantity ? { type: "error" } : undefined}
                containerClassName="num-field num-center portal-count min-w-0 flex-1"
              />
              <Button
                label="Add one"
                size="lg"
                isIconOnly
                icon={<Icon icon={PlusIcon} />}
                isDisabled={qty >= MAX_ORDER_QUANTITY}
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
        </VStack>
        <Text type="supporting" as="p">
          Numbers that can&apos;t be delivered in this area code are refunded to
          your wallet.
        </Text>
      </VStack>

      <VStack as="aside" className="lg:col-span-5">
        <VStack className="panel portal-ticket lg:sticky lg:top-26">
          <VStack gap={6} data-carrier={carrier?.slug} className={cn("portal-ticket-plate", carrier && "surface-carrier portal-ticket-lit")}>
            {/* The chosen carrier's colour runs in over the one before it. */}
            {carrier && previousSlug && previousSlug !== carrier.slug && (
              <span aria-hidden data-carrier={previousSlug} className="surface-carrier portal-ticket-ground" />
            )}
            {carrier && <span key={carrier.slug} aria-hidden className="surface-carrier portal-ticket-ground portal-ticket-flow" />}
            <HStack gap={4} justify="between" align="center" className="relative min-h-11">
              <Heading level={2} color="inherit">Summary</Heading>
              {carrier && <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={carriers.indexOf(carrier)} />}
            </HStack>
            <VStack as="dl" gap={1} className="relative">
              <dt>
                <Text weight="medium" color="inherit">Total</Text>
              </dt>
              <dd>
                <FitFigure cents={total} size="xl" isStill />
              </dd>
            </VStack>
            <dl className="portal-ticket-facts">
              <Fact label="Carrier">{carrier?.name ?? "Not selected"}</Fact>
              <Fact label="Price per number" mono={!!carrier}>
                {carrier ? money(carrier.priceCents) : "Pick a carrier"}
              </Fact>
              <Fact label="Quantity" mono={qty > 0}>
                {qty ? qty.toLocaleString("en-US") : "Not set"}
              </Fact>
            </dl>
          </VStack>
          <VStack gap={5} className="p-5 md:p-7">
            <MetadataList label={{ width: "9rem" }}>
              <Row label="Balance now" mono>
                {money(balanceCents)}
              </Row>
              <Row label="Balance after" mono danger={short}>
                {money(after)}
              </Row>
            </MetadataList>

            {short ? (
              <VStack
                gap={3}
                hAlign="start"
                className="max-lg:[&>*:last-child]:hidden"
              >
                <FormAlert>
                  Your balance is {money(-after)} short for this order. Lower
                  the quantity or add funds.
                </FormAlert>
                <WhatsAppButton
                  number={whatsapp}
                  message="Hi, I'd like to add funds to my PortFlow USA wallet."
                />
              </VStack>
            ) : (
              <VStack gap={2}>
                {/* Below lg the bar at the foot of the screen holds the button. */}
                <VStack className="max-lg:hidden">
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
                </VStack>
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
        </VStack>
      </VStack>

      {/* Below lg the summary sits under every field, so the money and the button ride along
          at the foot of the screen: total, balance after (danger when short) and the one
          emerald action, or the way to add funds. The summary card keeps the details. */}
      <VStack
        aria-label="Order total"
        role="region"
        className="portal-pay sticky bottom-0 z-10 -mx-4 -mb-16 px-4 py-3 md:-mx-8 md:px-8 lg:hidden"
        data-carrier={carrier?.slug}
      >
        <HStack gap={4} justify="between" align="center">
          <VStack gap={0} className="min-w-0">
            <span className="figure text-3xl">{money(total)}</span>
            <Text
              type="supporting"
              color={short ? "inherit" : "secondary"}
              className={cn(short && "text-danger-ink")}
            >
              {short ? (
                <>
                  <Text type="inherit" className="num">
                    {money(-after)}
                  </Text>{" "}
                  short
                </>
              ) : (
                <>
                  Balance after{" "}
                  <Text type="inherit" className="num">
                    {money(after)}
                  </Text>
                </>
              )}
            </Text>
          </VStack>
          {short ? (
            <WhatsAppButton
              number={whatsapp}
              message="Hi, I'd like to add funds to my PortFlow USA wallet."
            />
          ) : (
            <SubmitButton
              size="lg"
              disabled={!ready}
              disabledReason={
                missing.length
                  ? `To place the order, ${listOf(missing)}.`
                  : undefined
              }
              pendingLabel="Placing order"
            >
              Place order
            </SubmitButton>
          )}
        </HStack>
      </VStack>
    </form>
  )
}

function Row({
  label,
  children,
  mono,
  danger,
}: {
  label: string
  children: React.ReactNode
  mono?: boolean
  danger?: boolean
}) {
  return (
    <MetadataListItem label={label}>
      <Text
        display="block"
        weight="medium"
        color={danger ? "inherit" : "primary"}
        className={cn("text-right", mono && "num", danger && "text-danger-ink")}
      >
        {children}
      </Text>
    </MetadataListItem>
  )
}

/** One fact on the ticket's coloured plate: label over value, in the plate's own ink. */
function Fact({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <VStack gap={0.5} className="min-w-0">
      <dt>
        <Text type="supporting" color="inherit">{label}</Text>
      </dt>
      <dd>
        <Text weight="semibold" color="inherit" className={cn(mono && "num")}>{children}</Text>
      </dd>
    </VStack>
  )
}

/** "a", "a and b", "a, b and c". */
function listOf(items: string[]) {
  if (items.length <= 1) return items[0] ?? ""
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
}
