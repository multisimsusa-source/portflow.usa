"use client"

import { useEffect, useState } from "react"
import { Text } from "@astryxdesign/core/Text"

import { dateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

/** "Just now", "12 min", "1 h 05 min", "2 d 3 h": short enough for a dense row. */
function elapsedLabel(fromIso: string, now = Date.now()) {
  const minutes = Math.max(
    0,
    Math.floor((now - new Date(fromIso).getTime()) / 60_000)
  )
  if (minutes < 1) return "Just now"
  // A no-break space inside each unit, so a narrow space breaks "20 h / 21 min", never "20 / h".
  if (minutes < 60) return `${minutes}\u00a0min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24)
    return `${hours}\u00a0h ${String(minutes % 60).padStart(2, "0")}\u00a0min`
  return `${Math.floor(hours / 24)}\u00a0d ${hours % 24}\u00a0h`
}

/**
 * How long something has been waiting, kept current every 30 seconds. The full date and time
 * is in the title. `tone="live"` (tangerine) only for work still waiting. A Server Component
 * passes `now` (its render time) so the first paint matches the server's HTML exactly.
 */
export function Elapsed({
  since,
  now: renderedAt,
  tone,
  isFrozen = false,
}: {
  since: string
  now: number
  tone?: "live"
  /** Keep `now` fixed (demo pages). */ isFrozen?: boolean
}) {
  const [now, setNow] = useState(renderedAt)
  useEffect(() => {
    if (isFrozen) return
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const id = setInterval(tick, 30_000)
    return () => {
      clearTimeout(first)
      clearInterval(id)
    }
  }, [isFrozen])
  const label = elapsedLabel(since, now)
  return (
    <time dateTime={since} title={dateTime(since)}>
      <Text
        type="inherit"
        color="inherit"
        className={cn(tone === "live" && "text-live-ink")}
      >
        {/* Only the figures are mono, so "12 min" and "Just now" share the sentence's face. */}
        {label.split(/(\d+)/).map((part, i) =>
          /^\d+$/.test(part) ? (
            <Text key={i} type="inherit" color="inherit" className="num">
              {part}
            </Text>
          ) : (
            part
          )
        )}
      </Text>
    </time>
  )
}
