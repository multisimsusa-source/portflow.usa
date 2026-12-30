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
 * One clock for every wait on the page: a queue of a hundred orders ticks once, in one update,
 * not on a hundred timers of its own.
 */
const waits = new Set<(now: number) => void>()
let clock: ReturnType<typeof setInterval> | undefined
let first: ReturnType<typeof setTimeout> | undefined
function tick() {
  first = undefined
  const now = Date.now()
  waits.forEach((set) => set(now))
}
function onClock(set: (now: number) => void) {
  waits.add(set)
  clock ??= setInterval(tick, 30_000)
  first ??= setTimeout(tick, 1000)
  return () => {
    waits.delete(set)
    if (waits.size) return
    clearInterval(clock)
    clearTimeout(first)
    clock = first = undefined
  }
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
  // The words, not the time: a tick that changes no words draws nothing.
  const [ticked, setTicked] = useState({ since, renderedAt, label: elapsedLabel(since, renderedAt) })
  useEffect(() => {
    if (isFrozen) return
    return onClock((now) => {
      const label = elapsedLabel(since, now)
      setTicked((t) => (t.label === label && t.since === since ? t : { since, renderedAt: now, label }))
    })
  }, [isFrozen, since])
  // Fresh page data carries a newer reading than the last tick; an older one never wins.
  const isStale = ticked.since !== since || renderedAt > ticked.renderedAt
  const label = isStale ? elapsedLabel(since, renderedAt) : ticked.label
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
