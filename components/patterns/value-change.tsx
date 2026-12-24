"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

/**
 * A figure that can change while it is on screen (the balance, the queue count, an order's
 * delivered count). When `value` changes after the first render, the new figure slides a quarter
 * of a line in from the side it came from: up when it grew, down when it shrank. The first
 * render, and every keystroke-driven figure, never moves (don't wrap totals that follow typing).
 * Reduce Motion: nothing moves with a mouse; under a finger a 200ms cross-fade.
 */
export function ValueChange({ value, children }: { value: number; children: React.ReactNode }) {
  const [seen, setSeen] = useState({ value, dir: undefined as "up" | "down" | undefined, n: 0 })
  if (seen.value !== value) setSeen({ value, dir: value > seen.value ? "up" : "down", n: seen.n + 1 })
  return (
    // Re-keyed on each change so the animation plays again from the new value.
    <span key={seen.n} className={cn("motion-value", seen.dir && `motion-value-${seen.dir}`)}>
      {children}
    </span>
  )
}
