"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { Tooltip } from "@astryxdesign/core/Tooltip"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { areaCodesOf, checkAreaCode } from "@/lib/area-codes"
import { money } from "@/lib/format"
import { stateTiles } from "@/lib/us-map"
import { cn } from "@/lib/utils"

export type LookupCarrier = {
  slug: string
  name: string
  logoUrl: string | null
  priceCents: number
}

/** Column and row placement for the 11 x 8 tile grid; Tailwind can't build these class names from data. */
const cols = [
  "col-start-1",
  "col-start-2",
  "col-start-3",
  "col-start-4",
  "col-start-5",
  "col-start-6",
  "col-start-7",
  "col-start-8",
  "col-start-9",
  "col-start-10",
  "col-start-11",
]
const rows = [
  "row-start-1",
  "row-start-2",
  "row-start-3",
  "row-start-4",
  "row-start-5",
  "row-start-6",
  "row-start-7",
  "row-start-8",
]

/**
 * The home page's working answer: type an area code, its state lights emerald (with the logo's cut corner) on a quiet tile map,
 * and the carriers you can request it on are listed with their prices. Click a state to try one of its codes.
 */
export function AreaCodeMap({
  carriers,
  initialCode = "312",
}: {
  carriers: LookupCarrier[]
  initialCode?: string
}) {
  const [code, setCode] = useState(initialCode)
  const statusId = useId()
  const check = checkAreaCode(code)
  const valid = check.status === "valid"
  const litState = check.status === "valid" ? check.state : undefined
  // The tile grid is one Tab stop: arrow keys move between states (in reading order), Enter or
  // Space picks one. The tab stop sits on the lit state, or the first tile.
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([])
  const litIndex = stateTiles.findIndex((t) => t.code === litState)
  const tabIndex = focusIndex ?? (litIndex >= 0 ? litIndex : 0)
  const moveFocus = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? stateTiles.length - 1 : step ? (index + step + stateTiles.length) % stateTiles.length : null
    if (next === null) return
    event.preventDefault()
    setFocusIndex(next)
    tileRefs.current[next]?.focus()
  }

  return (
    <VStack gap={6} className="rounded-2xl border bg-card p-5 sm:p-7">
      <HStack gap={4} vAlign="end" wrap="wrap" className="gap-y-2">
        <TextInput
          label="Area code"
          value={code}
          onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 3))}
          inputMode="numeric"
          autoComplete="off"
          width="7.5rem"
          aria-describedby={statusId}
          containerClassName="num-field [&_input]:text-xl [&_input]:font-semibold"
        />
        <Text
          as="p"
          color="secondary"
          id={statusId}
          aria-live="polite"
          className="pb-2.5 text-sm"
        >
          {code.length === 3 && check.message.startsWith(code) ? (
            <>
              <Code value={code} />
              {check.message.slice(3)}
            </>
          ) : (
            check.message
          )}
        </Text>
      </HStack>

      <div
        role="group"
        aria-label="US states. Use the arrow keys to move between states."
        className="hidden grid-cols-11 grid-rows-8 gap-1 sm:grid"
      >
        {stateTiles.map((tile, index) => {
          const active = tile.code === litState
          const codes = areaCodesOf(tile.code)
          return (
            <Tooltip
              key={tile.code}
              content={tile.name}
              focusTrigger="never"
              touchTrigger="none"
            >
              <button
                ref={(el) => {
                  tileRefs.current[index] = el
                }}
                type="button"
                tabIndex={index === tabIndex ? 0 : -1}
                onKeyDown={(event) => moveFocus(event, index)}
                onFocus={() => setFocusIndex(index)}
                aria-pressed={active}
                aria-label={`${tile.name}: area codes ${codes.join(", ")}`}
                onClick={() => {
                  setCode(codes[0] ?? "")
                  setFocusIndex(index)
                }}
                className={cn(
                  cols[tile.col],
                  rows[tile.row],
                  "grid aspect-square place-items-center rounded-md text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                  active
                    ? "cut-sm bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-border hover:text-foreground"
                )}
              >
                {tile.code}
              </button>
            </Tooltip>
          )
        })}
      </div>
      {/* On phones the tiles are too small to tap, so the map is a picture there (hidden from
          assistive tech) and the field is the input. Only the lit state carries its letters. */}
      <div
        aria-hidden
        className="order-last grid grid-cols-11 grid-rows-8 gap-0.5 sm:hidden"
      >
        {stateTiles.map((tile) => (
          <span
            key={tile.code}
            className={cn(
              cols[tile.col],
              rows[tile.row],
              "grid aspect-square place-items-center rounded-sm text-xs font-semibold transition-colors",
              tile.code === litState
                ? "cut-xs bg-primary text-primary-foreground"
                : "bg-muted"
            )}
          >
            {tile.code === litState ? tile.code : null}
          </span>
        ))}
      </div>

      <VStack gap={3} className="border-t pt-5">
        <Text as="p" color="secondary" className="text-sm">
          {valid ? (
            <>
              Request <Code value={code} /> on any of these carriers
            </>
          ) : (
            <>Carriers you can request</>
          )}
        </Text>
        {carriers.length ? (
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {carriers.map((carrier, index) => (
              <li key={carrier.slug}>
                <ClickableCard
                  label={`${carrier.name} port numbers, ${money(carrier.priceCents)}`}
                  href={`/carriers/${carrier.slug}`}
                  padding={2}
                >
                  <HStack
                    gap={3}
                    vAlign="center"
                    justify="between"
                    className="px-1"
                  >
                    <CarrierMark
                      name={carrier.name}
                      slug={carrier.slug}
                      logoUrl={carrier.logoUrl}
                      index={index}
                      size="sm"
                    />
                    <Text weight="semibold" className="num text-sm">
                      {money(carrier.priceCents)}
                    </Text>
                  </HStack>
                </ClickableCard>
              </li>
            ))}
          </ul>
        ) : (
          <Text as="p" color="secondary" className="text-sm">
            The carrier list is being updated. Message us for today&apos;s
            carriers.
          </Text>
        )}
      </VStack>
    </VStack>
  )
}

/** An area code inside a sentence: mono, semibold, ink. */
function Code({ value }: { value: string }) {
  return (
    <Text weight="semibold" color="primary" className="num">
      {value}
    </Text>
  )
}

/** What one delivered line looks like. 555-01xx numbers are reserved for fiction. */
export function ExampleLine({
  code = "312",
  validDays = 5,
}: {
  code?: string
  validDays?: number
}) {
  const cells = [
    ["Phone number", `(${code}) 555-0147`],
    ["Account number", "4471 0923"],
    ["PIN", "8215"],
    ["Valid for", `${validDays} days`],
  ] as const
  return (
    <figure className="overflow-hidden rounded-xl border bg-card">
      <HStack
        as="figcaption"
        gap={3}
        vAlign="center"
        justify="between"
        wrap="wrap"
        className="gap-y-0.5 border-b bg-canvas px-5 py-3"
      >
        <Text weight="medium" className="text-sm whitespace-nowrap">
          One delivered line
        </Text>
        <Text color="secondary" className="text-xs whitespace-nowrap">
          Example, not a real number
        </Text>
      </HStack>
      <dl className="grid grid-cols-2 sm:grid-cols-[1.5fr_1.2fr_0.8fr_0.9fr]">
        {cells.map(([label, value], i) => (
          <VStack
            key={label}
            gap={1.5}
            className={cn(
              "px-4 py-4 sm:px-5",
              i % 2 === 1 && "border-l",
              i > 1 && "border-t sm:border-t-0",
              i === 2 && "sm:border-l"
            )}
          >
            <dt>
              <Text color="secondary" className="text-xs">
                {label}
              </Text>
            </dt>
            <dd>
              <Text
                weight="semibold"
                className="num text-base whitespace-nowrap"
              >
                {value}
              </Text>
            </dd>
          </VStack>
        ))}
      </dl>
    </figure>
  )
}
