"use client"

import { lazy, memo, startTransition, Suspense, useEffect, useRef, useState } from "react"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"

import type { PlotProps } from "@/components/patterns/chart-plots"

/**
 * Portflow charts on Recharts. Every colour is a theme token, so light and dark come from the
 * theme: one series in the brand ink, the point that matters (today) in the lit gradient,
 * hairline solid grid, quiet mono ticks. Tangerine stays out: it means waiting, never data.
 * Each chart has a hover tooltip and a table with the same figures for screen readers.
 *
 * The table and an empty slot of the chart's size come with the page. The drawing (chart-plots.tsx,
 * its own chunk) follows once the page has settled, before anyone scrolls down to it, and is
 * uncovered from the left the first time it is seen.
 */

export type ChartPoint = {
  /** Stable key, such as the ISO day. */
  key: string
  /** Short label under the axis, such as "29" or "Dec 29". */
  tick: string
  /** The tooltip and table heading for the point, such as "Tue Dec 29". */
  title: string
  value: number
  /** The value in words for the tooltip and table, such as "27 orders" or "$630.50". */
  valueText: string
  /** A second figure for the tooltip and table only, such as "57 numbers". */
  detail?: string
}

type ChartProps = {
  data: ChartPoint[]
  /** Names the chart for screen readers: "Orders per day, last 14 days". */
  caption: string
  /** Table column for the value: "Orders", "Sales". */
  valueLabel: string
  /** Table column for the detail, when the points have one. */
  detailLabel?: string
  /** Formats the y-axis ticks: whole numbers, or compact dollars. */
  formatTick?: (value: number) => string
  /** The smallest height the chart takes, axis included. */
  minHeight?: number
  /** Values are in cents: ticks step in whole dollars. */
  isMoney?: boolean
}

const whole = (n: number) => n.toLocaleString("en-US")

/** Compact dollars for an axis: $0, $500, $1.5K, $20K. Values are cents; pair with isMoney. */
export function dollarTick(cents: number) {
  const dollars = cents / 100
  if (dollars >= 1000) return `$${(dollars / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}K`
  return `$${dollars.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
}

const loadPlots = () => import("@/components/patterns/chart-plots")
// A refresh of the page data hands over new arrays with the same figures: nothing to draw again.
const same = (a: PlotProps, b: PlotProps) =>
  a.width === b.width &&
  a.height === b.height &&
  a.isMoney === b.isMoney &&
  a.formatTick === b.formatTick &&
  (a.data === b.data || JSON.stringify(a.data) === JSON.stringify(b.data))
const ColumnPlot = memo(lazy(() => loadPlots().then((m) => ({ default: m.ColumnPlot }))), same)
const TrendPlot = memo(lazy(() => loadPlots().then((m) => ({ default: m.TrendPlot }))), same)

/** One series as columns, the last point (today) lit. For counts per day or per item. */
export function ColumnChart(props: ChartProps) {
  return <ChartFrame {...props} plot={ColumnPlot} />
}

/** One series over time as a heavy line on a wash, its last point marked. For money or counts that trend. */
export function TrendChart(props: ChartProps) {
  return <ChartFrame {...props} plot={TrendPlot} />
}

/** The next quiet moment (Safari has no idle callback: a short wait there). */
const idle = () =>
  new Promise<void>((done) => {
    if (typeof requestIdleCallback === "function") requestIdleCallback(() => done(), { timeout: 1500 })
    else setTimeout(done, 200)
  })
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Charts wait their turn, so two of them never draw in the same frame. */
let turn: Promise<void> = Promise.resolve()
function takeTurn(run: () => void) {
  turn = turn.then(idle).then(run).then(() => wait(80))
}

/** The slot's size once the page has settled (a chart very far down waits until it is nearer); undefined until then. */
function useSlot(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState<{ width: number; height: number }>()
  useEffect(() => {
    const slot = ref.current
    if (!slot) return
    let isGone = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let isDrawn = false
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      if (!width || !height) return
      const draw = () => {
        isDrawn = true
        startTransition(() => setSize({ width: Math.round(width), height: Math.round(height) }))
      }
      // The first size draws at once; while the nav folds or the window is dragged, the last one does.
      clearTimeout(timer)
      if (isDrawn) timer = setTimeout(draw, 120)
      else draw()
    })
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return
        near.disconnect()
        // The page's own entrance first (under 400ms), then the first quiet moment.
        timer = setTimeout(async () => {
          await idle()
          await loadPlots().catch(() => {})
          takeTurn(() => !isGone && resize.observe(slot))
        }, 400)
      },
      { rootMargin: "3000px 0px" }
    )
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return
        seen.disconnect()
        slot.dataset.seen = ""
      },
      { threshold: 0.15 }
    )
    near.observe(slot)
    seen.observe(slot)
    return () => {
      isGone = true
      clearTimeout(timer)
      near.disconnect()
      seen.disconnect()
      resize.disconnect()
    }
  }, [ref])
  return size
}

/** Holds the chart's place, axis band included, and carries the screen-reader table. */
function ChartFrame({
  data,
  caption,
  valueLabel,
  detailLabel,
  formatTick = whole,
  minHeight = 192,
  isMoney,
  plot: Plot,
}: ChartProps & { plot: typeof ColumnPlot }) {
  const slot = useRef<HTMLDivElement>(null)
  const size = useSlot(slot)
  return (
    <figure className="m-0 flex min-w-0 flex-1 flex-col">
      <div ref={slot} aria-hidden className="ops-chart min-w-0 flex-1" style={{ minHeight }}>
        {size && (
          <Suspense>
            <div className="ops-chart-draw">
              <div>
                <Plot data={data} width={size.width} height={size.height} formatTick={formatTick} isMoney={isMoney} />
              </div>
            </div>
          </Suspense>
        )}
      </div>
      <figcaption>
        <VisuallyHidden>
          <table>
            <caption>{caption}</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">{valueLabel}</th>
                {detailLabel && <th scope="col">{detailLabel}</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.key}>
                  <th scope="row">{d.title}</th>
                  <td>{d.valueText}</td>
                  {detailLabel && <td>{d.detail}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </VisuallyHidden>
      </figcaption>
    </figure>
  )
}
