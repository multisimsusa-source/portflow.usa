"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * Portflow charts on Recharts. Every colour is a theme token, so light and dark come from the
 * theme: one series in the brand ink, the point that matters (today) in the primary emerald,
 * hairline solid grid, quiet mono ticks. Tangerine stays out: it means waiting, never data.
 * Each chart has a hover tooltip and a table with the same figures for screen readers.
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

const ink = "var(--color-brand-ink)"
const accent = "var(--color-primary)"
const hairline = "var(--color-border)"
const tickInk = "var(--color-muted-foreground)"
const surface = "var(--color-card)"
const tick = { fill: tickInk, fontSize: 12, className: "num" }

const whole = (n: number) => n.toLocaleString("en-US")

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

/** Compact dollars for an axis: $0, $500, $1.5K, $20K. Values are cents; pair with isMoney. */
export function dollarTick(cents: number) {
  const dollars = cents / 100
  if (dollars >= 1000) return `$${(dollars / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })}K`
  return `$${dollars.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
}

/** One series as columns, the last point (today) lit. For counts per day or per item. */
export function ColumnChart({ data, caption, valueLabel, detailLabel, formatTick = whole, minHeight = 192, isMoney }: ChartProps) {
  const last = data.length - 1
  const ticks = roundTicks(Math.max(0, ...data.map((d) => d.value)), isMoney ? 100 : 1)
  return (
    <ChartFrame data={data} caption={caption} valueLabel={valueLabel} detailLabel={detailLabel} minHeight={minHeight}>
      <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barCategoryGap="20%">
        <CartesianGrid vertical={false} stroke={hairline} />
        <XAxis dataKey="tick" tick={tick} tickLine={false} axisLine={{ stroke: hairline }} interval="preserveStartEnd" minTickGap={8} />
        <YAxis width={40} tick={tick} tickLine={false} axisLine={false} ticks={ticks} domain={[0, ticks.at(-1)!]} tickFormatter={formatTick} />
        <Tooltip cursor={{ fill: "var(--color-muted)" }} content={(p) => <ChartTip point={pointOf(p.payload)} isActive={p.active} />} />
        <Bar dataKey="value" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false}>
          {data.map((d, i) => (
            <Cell key={d.key} fill={i === last ? accent : ink} fillOpacity={i === last ? 1 : 0.45} />
          ))}
        </Bar>
      </BarChart>
    </ChartFrame>
  )
}

/** One series over time as a 2px line on a faint wash. For money or counts that trend. */
export function TrendChart({ data, caption, valueLabel, detailLabel, formatTick = whole, minHeight = 192, isMoney }: ChartProps) {
  const ticks = roundTicks(Math.max(0, ...data.map((d) => d.value)), isMoney ? 100 : 1)
  return (
    <ChartFrame data={data} caption={caption} valueLabel={valueLabel} detailLabel={detailLabel} minHeight={minHeight}>
      <AreaChart data={data} margin={{ top: 8, right: 24, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={hairline} />
        <XAxis dataKey="tick" tick={tick} tickLine={false} axisLine={{ stroke: hairline }} interval="preserveStartEnd" minTickGap={24} />
        <YAxis width={48} tick={tick} tickLine={false} axisLine={false} ticks={ticks} domain={[0, ticks.at(-1)!]} tickFormatter={formatTick} />
        <Tooltip cursor={{ stroke: hairline, strokeWidth: 1 }} content={(p) => <ChartTip point={pointOf(p.payload)} isActive={p.active} />} />
        <Area
          dataKey="value"
          type="monotone"
          stroke={accent}
          strokeWidth={2}
          fill={accent}
          fillOpacity={0.1}
          dot={false}
          activeDot={{ r: 4, fill: accent, stroke: surface, strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartFrame>
  )
}

/** Sizes the chart, axis band included, and carries the screen-reader table. */
function ChartFrame({
  data,
  caption,
  valueLabel,
  detailLabel,
  minHeight,
  children,
}: Omit<ChartProps, "formatTick"> & { minHeight: number; children: React.ReactElement }) {
  return (
    <figure className="m-0 flex min-w-0 flex-1 flex-col">
      <VStack aria-hidden className="min-w-0 flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={minHeight} initialDimension={{ width: 640, height: minHeight }}>
          {children}
        </ResponsiveContainer>
      </VStack>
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
