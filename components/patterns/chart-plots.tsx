"use client"

import { useId } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Tooltip, XAxis, YAxis } from "recharts"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import type { ChartPoint } from "@/components/patterns/charts"

/**
 * The drawings behind ColumnChart and TrendChart, in their own chunk (charts.tsx loads it once the
 * page has settled). Recharts' own way to lay out axis labels adds a span to the page and measures
 * it for every label, and each measure makes the browser restyle the page: about a second of work
 * on a slow machine. So nothing here is measured: every tick is offered (interval 0), a plain
 * <text> draws the ones that fit, and the size comes from the frame's ResizeObserver.
 */

export type PlotProps = {
  data: ChartPoint[]
  width: number
  height: number
  formatTick: (value: number) => string
  /** Values are in cents: ticks step in whole dollars. */
  isMoney?: boolean
}

const ink = "var(--color-brand-ink)"
const accent = "var(--color-primary)"
const hairline = "var(--color-border)"
const tickInk = "var(--color-muted-foreground)"
const surface = "var(--color-card)"

/**
 * Round axis ticks from zero: about four steps of 1, 2, 2.5 or 5 times a power of ten, in the
 * value's own unit (`unit` 100 makes cents step in whole dollars). The top tick covers the max.
 */
function roundTicks(max: number, unit = 1): number[] {
  const scaled = Math.max(1, max / unit)
  const raw = scaled / 4
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5, 10].map((m) => m * power).find((m) => m >= raw) ?? 10 * power) * unit
  // Whole-number data never gets a fractional step.
  const safe = unit === 1 ? Math.max(1, Math.ceil(step)) : step
  const count = Math.max(1, Math.ceil(max / safe))
  return Array.from({ length: count + 1 }, (_, i) => i * safe)
}

/** Lines at the value ticks only; the grid's own way asks for the axis labels' sizes again. */
const gridLines = (ticks: number[]) => ({
  vertical: false,
  stroke: hairline,
  verticalCoordinatesGenerator: () => [],
  horizontalCoordinatesGenerator: ({ offset }: { offset: { top?: number; height?: number } }) =>
    ticks.map((t) => (offset.top ?? 0) + (offset.height ?? 0) * (1 - t / ticks.at(-1)!)),
})

type TickProps = { x?: number | string; y?: number | string; index?: number; payload?: { value?: unknown } }

/** The labels under the axis: counted back from today, every one that fits without touching. */
function dayTick(data: ChartPoint[], plotWidth: number, gap: number) {
  const room = plotWidth / Math.max(1, data.length)
  // A mono digit at 12px is just over 7px wide.
  const label = Math.max(...data.map((d) => d.tick.length)) * 7.3 + gap
  const every = Math.max(1, Math.ceil(label / room))
  const last = data.length - 1
  return function DayTick({ x, y, index = 0 }: TickProps) {
    if ((last - index) % every !== 0) return <g />
    return (
      <text x={x} y={y} dy="0.71em" textAnchor="middle" fill={tickInk} fontSize={12} className="num">
        {data[index]?.tick}
      </text>
    )
  }
}

function valueTick(formatTick: (value: number) => string) {
  return function ValueTick({ x, y, payload }: TickProps) {
    return (
      <text x={x} y={y} dy="0.355em" textAnchor="end" fill={tickInk} fontSize={12} className="num">
        {formatTick(Number(payload?.value))}
      </text>
    )
  }
}

/** One series as columns, the last point (today) lit. */
export function ColumnPlot({ data, width, height, formatTick, isMoney }: PlotProps) {
  const id = useId()
  const last = data.length - 1
  const ticks = roundTicks(Math.max(0, ...data.map((d) => d.value)), isMoney ? 100 : 1)
  return (
    <BarChart width={width} height={height} data={data} margin={{ top: 28, right: 0, bottom: 0, left: 0 }} barCategoryGap="12%">
      <CartesianGrid {...gridLines(ticks)} />
      <XAxis dataKey="tick" tick={dayTick(data, width - 40, 8)} tickLine={false} axisLine={{ stroke: hairline }} interval={0} />
      <YAxis width={40} tick={valueTick(formatTick)} tickLine={false} axisLine={false} ticks={ticks} domain={[0, ticks.at(-1)!]} interval={0} />
      <Tooltip cursor={{ fill: "var(--color-muted)" }} content={(p) => <ChartTip point={pointOf(p.payload)} isActive={p.active} />} />
      <defs>
        <linearGradient id={`${id}-today`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--glow-emerald)" />
          <stop offset="100%" stopColor="var(--glow-cyan)" />
        </linearGradient>
        <linearGradient id={`${id}-past`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ink} stopOpacity={0.72} />
          <stop offset="100%" stopColor={ink} stopOpacity={0.16} />
        </linearGradient>
      </defs>
      <Bar dataKey="value" maxBarSize={96} radius={[10, 10, 0, 0]} isAnimationActive={false}>
        {data.map((d, i) => (
          <Cell key={d.key} fill={`url(#${id}-${i === last ? "today" : "past"})`} />
        ))}
        <LabelList
          dataKey="value"
          content={({ x, y, width: bar, value }) =>
            Number(value) > 0 ? (
              <text x={Number(x) + Number(bar) / 2} y={Number(y) - 8} textAnchor="middle" fill="var(--color-foreground)" fontSize={13} fontWeight={700}>
                {formatTick(Number(value))}
              </text>
            ) : null
          }
        />
      </Bar>
    </BarChart>
  )
}

/** One series over time as a heavy line on a wash, its last point marked. */
export function TrendPlot({ data, width, height, formatTick, isMoney }: PlotProps) {
  const id = useId()
  const last = data.length - 1
  const ticks = roundTicks(Math.max(0, ...data.map((d) => d.value)), isMoney ? 100 : 1)
  return (
    <AreaChart width={width} height={height} data={data} margin={{ top: 16, right: 24, bottom: 0, left: 0 }}>
      <CartesianGrid {...gridLines(ticks)} />
      <XAxis dataKey="tick" tick={dayTick(data, width - 72, 24)} tickLine={false} axisLine={{ stroke: hairline }} interval={0} />
      <YAxis width={48} tick={valueTick(formatTick)} tickLine={false} axisLine={false} ticks={ticks} domain={[0, ticks.at(-1)!]} interval={0} />
      <Tooltip cursor={{ stroke: hairline, strokeWidth: 1 }} content={(p) => <ChartTip point={pointOf(p.payload)} isActive={p.active} />} />
      <defs>
        <linearGradient id={`${id}-fall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity={0.42} />
          <stop offset="100%" stopColor={accent} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area
        dataKey="value"
        type="monotone"
        stroke={accent}
        strokeWidth={4}
        strokeLinejoin="round"
        fill={`url(#${id}-fall)`}
        dot={(p) => (p.index === last ? <circle key={p.index} cx={p.cx} cy={p.cy} r={7} fill={accent} stroke={surface} strokeWidth={3} /> : <g key={p.index} />)}
        activeDot={{ r: 7, fill: accent, stroke: surface, strokeWidth: 2 }}
        isAnimationActive={false}
      />
    </AreaChart>
  )
}

function pointOf(payload: ReadonlyArray<{ payload?: unknown }> | undefined): ChartPoint | undefined {
  return payload?.[0]?.payload as ChartPoint | undefined
}

/** The hover card: the day, then the figures, on the popover surface like Astryx menus. */
function ChartTip({ point, isActive }: { point?: ChartPoint; isActive?: boolean }) {
  if (!isActive || !point) return null
  return (
    <VStack gap={0.5} className="rounded-md border bg-popover px-3 py-2 text-popover-foreground shadow-sm">
      <Text size="sm" weight="semibold">
        {point.title}
      </Text>
      <Text size="sm" className="num">
        {point.valueText}
      </Text>
      {point.detail && (
        <Text size="sm" color="secondary" className="num">
          {point.detail}
        </Text>
      )}
    </VStack>
  )
}
