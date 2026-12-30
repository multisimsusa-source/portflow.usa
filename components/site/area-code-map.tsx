"use client"

import { memo, useCallback, useId, useRef, useState, type KeyboardEvent } from "react"
import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { Tooltip } from "@astryxdesign/core/Tooltip"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Container } from "@/components/site/layout"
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
 * The home page's working answer, edge to edge on the lit ground: the area code is typed at headline size, its state rises
 * out of a map of keys lying in perspective, and the carriers you can request it on hang off the foot with their prices.
 * Click a state to try one of its codes. Looks and motion: .story-map and .story-offers in app/styles/home-story.css.
 */
export function AreaCodeMap({
  carriers,
  initialCode = "312",
  children,
}: {
  carriers: LookupCarrier[]
  initialCode?: string
  /** The section's heading, set above the field. */
  children?: React.ReactNode
}) {
  const [code, setCode] = useState(initialCode)
  const statusId = useId()
  const check = checkAreaCode(code)
  const valid = check.status === "valid"
  const litState = check.status === "valid" ? check.state : undefined

  return (
    <div className="story-map">
      <div className="surface-bright story-map-face">
        <div aria-hidden className="surface-bright story-map-ground" />
        <Container className="grid gap-12 pt-28 pb-32 md:pt-44 md:pb-40 lg:grid-cols-12 lg:items-center lg:gap-10">
          <VStack gap={8} className="lg:col-span-5">
            {children}
            <VStack gap={4}>
              <TextInput
                label="Area code"
                value={code}
                onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 3))}
                inputMode="numeric"
                autoComplete="off"
                size="lg"
                aria-describedby={statusId}
                containerClassName="num-field story-code"
              />
              <Text as="p" weight="semibold" id={statusId} aria-live="polite" className="mt-4 block text-xl md:text-2xl">
                {code.length === 3 && check.message.startsWith(code) ? (
                  <>
                    <Code value={code} />
                    {check.message.slice(3)}
                  </>
                ) : (
                  check.message
                )}
              </Text>
            </VStack>
          </VStack>

          <div className="story-map-stage lg:col-span-7">
            {litState && (
              <span aria-hidden className="figure story-map-letters">
                {litState}
              </span>
            )}
            <StateKeys litState={litState} onPick={setCode} />
            {/* On phones the tiles are too small to tap, so the map is a picture there (hidden from
                assistive tech) and the field is the input. Only the lit state carries its letters. */}
            <div aria-hidden className="story-map-tilt grid grid-cols-11 grid-rows-8 gap-1 sm:hidden">
              {stateTiles.map((tile) => (
                <span
                  key={tile.code}
                  data-lit={tile.code === litState || undefined}
                  className={cn(cols[tile.col], rows[tile.row], "story-tile grid aspect-square place-items-center rounded-sm text-xs font-bold")}
                >
                  {tile.code === litState ? tile.code : null}
                </span>
              ))}
            </div>
          </div>
        </Container>
      </div>
      <Container>
        <CarrierLinks carriers={carriers} code={valid ? code : undefined} />
      </Container>
    </div>
  )
}

/**
 * The states as keys. One Tab stop: arrow keys move between states (in reading order), Enter or
 * Space picks one. The tab stop sits on the lit state, or the first key. Apart from the field, and
 * each key on its own, so a new code draws only the two keys that change, not all fifty-one.
 */
const StateKeys = memo(function StateKeys({ litState, onPick }: { litState?: string; onPick: (code: string) => void }) {
  const [focusIndex, setFocusIndex] = useState<number | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const litIndex = stateTiles.findIndex((t) => t.code === litState)
  const tabIndex = focusIndex ?? (litIndex >= 0 ? litIndex : 0)
  const moveFocus = useCallback((event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    const next =
      event.key === "Home" ? 0 : event.key === "End" ? stateTiles.length - 1 : step ? (index + step + stateTiles.length) % stateTiles.length : null
    if (next === null) return
    event.preventDefault()
    setFocusIndex(next)
    grid.current?.querySelectorAll("button")[next]?.focus()
  }, [])
  return (
    <div
      ref={grid}
      role="group"
      aria-label="US states. Use the arrow keys to move between states."
      className="story-map-tilt hidden grid-cols-11 grid-rows-8 gap-2 sm:grid"
    >
      {stateTiles.map((tile, index) => (
        <StateKey
          key={tile.code}
          index={index}
          active={tile.code === litState}
          isTabStop={index === tabIndex}
          onPick={onPick}
          onFocusIndex={setFocusIndex}
          onMove={moveFocus}
        />
      ))}
    </div>
  )
})

const StateKey = memo(function StateKey({
  index,
  active,
  isTabStop,
  onPick,
  onFocusIndex,
  onMove,
}: {
  index: number
  active: boolean
  isTabStop: boolean
  onPick: (code: string) => void
  onFocusIndex: (index: number) => void
  onMove: (event: KeyboardEvent, index: number) => void
}) {
  const tile = stateTiles[index]!
  const codes = areaCodesOf(tile.code)
  return (
    <Tooltip content={tile.name} focusTrigger="never" touchTrigger="none">
      <button
        type="button"
        tabIndex={isTabStop ? 0 : -1}
        onKeyDown={(event) => onMove(event, index)}
        onFocus={() => onFocusIndex(index)}
        aria-pressed={active}
        aria-label={`${tile.name}: area codes ${codes.join(", ")}`}
        data-lit={active || undefined}
        onClick={() => {
          onPick(codes[0] ?? "")
          onFocusIndex(index)
        }}
        className={cn(
          cols[tile.col],
          rows[tile.row],
          "story-tile grid aspect-square place-items-center rounded-md text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring lg:text-base"
        )}
      >
        {tile.code}
      </button>
    </Tooltip>
  )
})

/** Every carrier with its price; each opens the carrier's page with the area code filled in. */
function CarrierLinks({ carriers, code }: { carriers: LookupCarrier[]; code?: string }) {
  if (!carriers.length) {
    return (
      <div className="story-offers p-6 md:p-8">
        <Text as="p">The carrier list is being updated. Message us for today&apos;s carriers.</Text>
      </div>
    )
  }
  return (
    <div className="story-offers">
      <Text as="p" weight="semibold" className="block px-5 pt-6 text-lg md:px-8 md:pt-8 md:text-2xl">
        {code ? (
          <>
            Request <Code value={code} /> on any of these carriers
          </>
        ) : (
          <>Carriers you can request</>
        )}
      </Text>
      <ul className="mt-3 grid grid-cols-2 md:grid-flow-col md:auto-cols-fr md:grid-cols-none">
        {carriers.map((carrier, index) => (
          <li key={carrier.slug} data-carrier={carrier.slug} className="story-offer">
            <ClickableCard
              label={`${carrier.name} port numbers, ${money(carrier.priceCents)}`}
              href={`/carriers/${carrier.slug}${code ? `?area=${code}` : ""}`}
              padding={0}
            >
              <VStack gap={4} hAlign="start" className="px-5 pt-4 pb-7 md:px-8 md:pb-9">
                <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={index} size="sm" />
                <Text className="figure text-4xl lg:text-5xl">{money(carrier.priceCents)}</Text>
              </VStack>
            </ClickableCard>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** An area code inside a sentence: mono, semibold, ink. */
function Code({ value }: { value: string }) {
  return (
    <Text weight="semibold" color="primary" className="num text-[length:inherit]">
      {value}
    </Text>
  )
}
