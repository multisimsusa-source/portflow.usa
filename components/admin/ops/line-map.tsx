import type { Database } from "@/lib/database.types"

type LineState = Database["public"]["Enums"]["line_status"]

/** Past this many lines each cell would be a speck, so the map becomes three measured blocks. */
const MOST = 160

/** Every line of an order as a cell in its own state, in order. Decoration: the counts are in words beside it. */
export function LineMap({ lines }: { lines: LineState[] }) {
  if (lines.length > MOST)
    return (
      <div aria-hidden className="ops-map flex-nowrap">
        {(["delivered", "waiting", "refunded"] as const).map((s) => {
          const n = lines.filter((l) => l === s).length
          return n ? <span key={s} data-state={s} style={{ flex: `${n} 1 0` }} /> : null
        })}
      </div>
    )
  const size = lines.length > 40 ? { "--cell": "0.75rem", "--cell-tall": "1rem" } : undefined
  return (
    <div aria-hidden className="ops-map" style={size as React.CSSProperties | undefined}>
      {lines.map((s, i) => (
        <span key={i} data-state={s} />
      ))}
    </div>
  )
}
