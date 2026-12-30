/** At most this many bars, so a very long queue stays readable; the oldest are the ones shown. */
const MOST = 120

/**
 * The backlog drawn: one bar per waiting order, oldest first, as tall as its wait. The square
 * root keeps today's orders visible beside one from last week. Decoration: the figures beside it
 * say the same.
 */
export function Skyline({ since, now }: { since: string[]; now: number }) {
  const waits = since.slice(0, MOST).map((s) => Math.max(1, now - Date.parse(s)))
  const longest = Math.max(1, ...waits)
  return (
    <div aria-hidden className="ops-skyline">
      {waits.map((w, i) => (
        <span
          key={i}
          style={
            {
              "--tall": Math.max(0.06, Math.sqrt(w / longest)).toFixed(3),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
