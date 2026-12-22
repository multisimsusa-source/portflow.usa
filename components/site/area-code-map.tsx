"use client"

import { useId, useState } from "react"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"

import { areaCodesOf, isAreaCode, stateOfAreaCode } from "@/lib/area-codes"
import { MAP_COLS, MAP_ROWS, stateTiles, type Region } from "@/lib/us-map"
import { cn } from "@/lib/utils"

const regionField: Record<Region, string> = {
  1: "bg-map-1 text-map-ink-1",
  2: "bg-map-2 text-map-ink-2",
  3: "bg-map-3 text-map-ink-3",
  4: "bg-map-4 text-map-ink-4",
  5: "bg-map-5 text-map-ink-5",
}

/**
 * The home page's working map: type an area code and its state lights up, with an example
 * of the line a dealer receives for it. Click a state to see its area codes.
 */
export function AreaCodeMap({ initialCode = "312" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode)
  const inputId = useId()
  const valid = isAreaCode(code)
  const litState = valid ? stateOfAreaCode[code] : undefined
  const lit = stateTiles.find((t) => t.code === litState)

  return (
    <VStack gap={5}>
      <HStack gap={4} vAlign="end" wrap="wrap" className="gap-y-2">
        <TextInput
          label="Try an area code"
          value={code}
          onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 3))}
          inputMode="numeric"
          autoComplete="off"
          width="7rem"
          containerClassName="num-field [&_input]:text-lg [&_input]:font-semibold"
        />
        <Text as="p" type="supporting" id={`${inputId}-status`} aria-live="polite" className="pb-3">
          {lit ? (
            <>
              <Text weight="semibold" color="primary" size="sm" className="num">
                {code}
              </Text>{" "}
              is in {lit.name}.
            </>
          ) : valid ? (
            <>{code} is not on this map yet. You can still order it.</>
          ) : code.length === 3 ? (
            <>US area codes start with 2 to 9.</>
          ) : (
            <>Three digits, like 212 or 713.</>
          )}
        </Text>
      </HStack>

      <div
        role="group"
        aria-label="US states"
        className="grid gap-[3px]"
        style={{ gridTemplateColumns: `repeat(${MAP_COLS}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${MAP_ROWS}, auto)` }}
      >
        {stateTiles.map((tile) => {
          const active = tile.code === litState
          const codes = areaCodesOf(tile.code)
          return (
            <button
              key={tile.code}
              type="button"
              aria-pressed={active}
              aria-label={`${tile.name}: area codes ${codes.join(", ")}`}
              onClick={() => setCode(codes[0] ?? "")}
              style={{ gridColumn: tile.col + 1, gridRow: tile.row + 1 }}
              className={cn(
                "grid aspect-square place-items-center rounded-[4px] text-[0.8125rem] font-bold transition-[background-color,color,transform] duration-200 ease-out-quint focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none sm:text-sm",
                active ? "scale-[1.06] bg-primary text-primary-foreground" : cn(regionField[tile.region], "hover:brightness-95")
              )}
            >
              {tile.code}
            </button>
          )
        })}
      </div>

      {lit && (
        <Text as="p" type="supporting">
          <Text weight="semibold" color="primary">
            {lit.name}:
          </Text>{" "}
          <span className="num">{areaCodesOf(lit.code).join("  ")}</span>
        </Text>
      )}

      <ExampleLine code={valid ? code : "312"} />
    </VStack>
  )
}

/** What one delivered line looks like. 555-01xx numbers are reserved for fiction. */
function ExampleLine({ code }: { code: string }) {
  const cells = [
    ["Phone number", `(${code}) 555-0147`],
    ["Account number", "4471 0923"],
    ["PIN", "8215"],
  ] as const
  return (
    <figure className="rounded-lg border bg-card">
      <figcaption className="flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <Text type="supporting" weight="semibold" className="text-xs">
          Example of one delivered line
        </Text>
        <Text type="supporting" weight="semibold" className="text-xs">
          Not a real number
        </Text>
      </figcaption>
      <dl className="grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {cells.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 px-4 py-3 sm:flex-col sm:items-start sm:gap-1">
            <dt>
              <Text type="supporting" className="text-xs">
                {label}
              </Text>
            </dt>
            <dd>
              <Text weight="semibold" className="num text-base">
                {value}
              </Text>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}
