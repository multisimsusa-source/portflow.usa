"use client"

import { useId, useState } from "react"

import { Input } from "@/components/ui/input"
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-semibold">
            Try an area code
          </label>
          <Input
            id={inputId}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 3))}
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            aria-describedby={`${inputId}-status`}
            className="num w-28 text-lg font-semibold"
          />
        </div>
        <p id={`${inputId}-status`} aria-live="polite" className="pb-3 text-sm text-muted-foreground">
          {lit ? (
            <>
              <span className="font-semibold text-foreground">{code}</span> is in {lit.name}.
            </>
          ) : valid ? (
            <>{code} is not on this map yet. You can still order it.</>
          ) : code.length === 3 ? (
            <>US area codes start with 2 to 9.</>
          ) : (
            <>Three digits, like 212 or 713.</>
          )}
        </p>
      </div>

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
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{lit.name}:</span>{" "}
          <span className="num">{areaCodesOf(lit.code).join("  ")}</span>
        </p>
      )}

      <ExampleLine code={valid ? code : "312"} />
    </div>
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
      <figcaption className="flex items-center justify-between border-b px-4 py-2.5 text-xs font-semibold text-muted-foreground">
        <span>Example of one delivered line</span>
        <span>Not a real number</span>
      </figcaption>
      <dl className="grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {cells.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 px-4 py-3 sm:flex-col sm:items-start sm:gap-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="num text-base font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}
