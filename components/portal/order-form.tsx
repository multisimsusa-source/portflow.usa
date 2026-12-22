"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { MinusIcon, PlusIcon } from "lucide-react"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"
import { SubmitButton } from "@/components/patterns/submit-button"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
const digits = (value: string, max: number) => value.replace(/\D/g, "").slice(0, max)

export function OrderForm({
  carriers,
  balanceCents,
  whatsapp,
  initialCarrier,
}: {
  carriers: OrderCarrier[]
  balanceCents: number
  whatsapp: string
  initialCarrier?: string
}) {
  const [state, action] = useActionState<OrderFormState, FormData>(placeOrder, {})
  const [carrierId, setCarrierId] = useState(carriers.find((c) => c.slug === initialCarrier)?.id ?? (carriers.length === 1 ? carriers[0]!.id : ""))
  const [zip, setZip] = useState("")
  const [areaCode, setAreaCode] = useState("")
  const [quantity, setQuantity] = useState("10")

  const carrier = carriers.find((c) => c.id === carrierId)
  const qty = Number(quantity) || 0
  const total = carrier ? carrier.priceCents * qty : 0
  const after = balanceCents - total
  const short = after < 0
  const areaState = isAreaCode(areaCode) ? stateOfAreaCode[areaCode] : undefined
  const ready = !!carrier && zip.length === 5 && isAreaCode(areaCode) && qty >= 1 && !short
  const e = state.fieldErrors ?? {}

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col gap-8 lg:col-span-7">
        {state.error && <FormAlert>{state.error}</FormAlert>}

        <FieldSet>
          <FieldLegend>Carrier</FieldLegend>
          <div className="grid gap-2 sm:grid-cols-2">
            {carriers.map((c, index) => (
              <label
                key={c.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-3 transition-colors hover:border-ring/60 has-checked:border-primary has-checked:bg-primary/5 has-checked:ring-1 has-checked:ring-primary has-focus-visible:ring-3 has-focus-visible:ring-ring/25"
              >
                <input
                  type="radio"
                  name="carrier_id"
                  value={c.id}
                  checked={carrierId === c.id}
                  onChange={() => setCarrierId(c.id)}
                  className="sr-only"
                />
                <CarrierMark name={c.name} logoUrl={c.logoUrl} index={index} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{c.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {plural(c.validityDays, "day")} valid, {c.deliveryTime.toLowerCase()}
                  </span>
                </span>
                <span className="num text-sm font-semibold">{money(c.priceCents)}</span>
              </label>
            ))}
          </div>
          <FieldError>{e.carrier_id}</FieldError>
        </FieldSet>

        <div className="grid gap-6 sm:grid-cols-3">
          <Field data-invalid={!!e.zip || undefined}>
            <FieldLabel htmlFor="zip">Zip code</FieldLabel>
            <Input
              id="zip"
              name="zip"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="60614"
              value={zip}
              onChange={(ev) => setZip(digits(ev.target.value, 5))}
              className="num"
              aria-invalid={!!e.zip || undefined}
            />
            <FieldError>{e.zip}</FieldError>
          </Field>
          <Field data-invalid={!!e.area_code || undefined}>
            <FieldLabel htmlFor="area_code">Area code</FieldLabel>
            <Input
              id="area_code"
              name="area_code"
              inputMode="numeric"
              placeholder="312"
              value={areaCode}
              onChange={(ev) => setAreaCode(digits(ev.target.value, 3))}
              className="num"
              aria-invalid={!!e.area_code || undefined}
              aria-describedby="area-hint"
            />
            <FieldDescription id="area-hint" aria-live="polite">
              {areaState ? stateName[areaState] : areaCode.length === 3 ? "Not a US area code" : "The numbers you want"}
            </FieldDescription>
            <FieldError>{e.area_code}</FieldError>
          </Field>
          <Field data-invalid={!!e.quantity || undefined}>
            <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
            <div className="flex">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-r-none border-r-0"
                aria-label="One less"
                onClick={() => setQuantity(String(Math.max(1, qty - 1)))}
              >
                <MinusIcon />
              </Button>
              <Input
                id="quantity"
                name="quantity"
                inputMode="numeric"
                value={quantity}
                onChange={(ev) => setQuantity(digits(ev.target.value, 6))}
                className="num rounded-none text-center"
                aria-invalid={!!e.quantity || undefined}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-l-none border-l-0"
                aria-label="One more"
                onClick={() => setQuantity(String(qty + 1))}
              >
                <PlusIcon />
              </Button>
            </div>
            <FieldError>{e.quantity}</FieldError>
          </Field>
        </div>
        <p className="text-sm text-muted-foreground">
          If the area code isn&apos;t available, those numbers are refunded to your wallet straight away.
        </p>
      </div>

      <aside className="lg:col-span-5">
        <div className="flex flex-col gap-5 rounded-lg border bg-card p-5 lg:sticky lg:top-24">
          <h2 className="type-title text-lg">Summary</h2>
          <dl className="flex flex-col gap-2.5 text-sm">
            <Row label="Carrier">{carrier?.name ?? <span className="text-muted-foreground">Not picked</span>}</Row>
            <Row label="Price per number" mono>
              {carrier ? money(carrier.priceCents) : "-"}
            </Row>
            <Row label="Quantity" mono>
              {qty || "-"}
            </Row>
            <div className="my-1 border-t" />
            <Row label="Total" mono strong>
              {money(total)}
            </Row>
            <Row label="Balance now" mono>
              {money(balanceCents)}
            </Row>
            <Row label="Balance after" mono className={cn(short && "text-danger-ink")}>
              {money(after)}
            </Row>
          </dl>

          {short ? (
            <div className="flex flex-col gap-3">
              <FormAlert>
                Your balance is {money(-after)} short for this order. Lower the quantity, or contact us to add funds.
              </FormAlert>
              <WhatsAppButton number={whatsapp} message="Hi, I'd like to add funds to my Portflow wallet." className="self-start" />
            </div>
          ) : (
            <SubmitButton size="lg" disabled={!ready} pendingLabel="Placing order">
              {carrier && qty ? `Place order for ${money(total)}` : "Place order"}
            </SubmitButton>
          )}
          <p className="text-xs text-muted-foreground">
            The total is taken from your wallet when you place the order. See{" "}
            <Link href="/refund-policy" className="underline underline-offset-2">
              refunds
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  )
}

function Row({ label, children, mono, strong, className }: { label: string; children: React.ReactNode; mono?: boolean; strong?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", className)}>
      <dt className={cn("text-muted-foreground", strong && "font-semibold text-foreground")}>{label}</dt>
      <dd className={cn(mono && "num", strong ? "text-lg font-semibold" : "font-medium")}>{children}</dd>
    </div>
  )
}
