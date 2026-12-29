"use client"

import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { Tooltip } from "@astryxdesign/core/Tooltip"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"

import { cn } from "@/lib/utils"

export type DayCount = {
  day: string
  label: string
  weekday: string
  orders: number
  numbers: number
}

/**
 * Orders per day as columns, one series, today last and lit. Each column is an SVG drawn to its
 * value (no inline styles), with the day under it; hovering or tapping a column shows the day's
 * orders and numbers. A table with the same figures is there for screen readers.
 */
export function OrdersChart({ days }: { days: DayCount[] }) {
  const max = Math.max(1, ...days.map((d) => d.orders))
  // A round top for the axis: 1, 2, 5, 10, 20, 50...
  const step = [1, 2, 5]
    .flatMap((m) => [1, 10, 100, 1000].map((p) => m * p))
    .sort((a, b) => a - b)
  const top = step.find((s) => s >= max) ?? max
  const last = days.length - 1
  // Any day with an order shows at least a sliver, so "one order" never reads as none.
  const height = (n: number) => Math.max(3, (n / top) * 100)

  return (
    <figure className="m-0 flex flex-1 flex-col">
      <HStack gap={2} align="stretch" aria-hidden className="min-h-40 flex-1">
        <VStackAxis top={top} />
        <ol className="grid flex-1 grid-cols-14 grid-rows-1 gap-1 border-b border-border sm:gap-2">
          {days.map((d, i) => (
            <li key={d.day} className="relative h-full">
              <Tooltip
                content={`${d.weekday} ${d.label}: ${d.orders} ${d.orders === 1 ? "order" : "orders"}, ${d.numbers} ${d.numbers === 1 ? "number" : "numbers"}`}
                touchTrigger="tap"
                hasHoverIndication={false}
              >
                <span className="group absolute inset-0 cursor-default rounded-sm transition-colors hover:bg-muted">
                  <svg
                    viewBox="0 0 10 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    {d.orders > 0 && (
                      <rect
                        x="1"
                        y={100 - height(d.orders)}
                        width="8"
                        height={height(d.orders)}
                        className={cn(
                          "transition-[fill]",
                          i === last
                            ? "fill-primary"
                            : "fill-brand-ink/40 group-hover:fill-brand-ink/70 dark:fill-brand-ink/60"
                        )}
                      />
                    )}
                  </svg>
                </span>
              </Tooltip>
            </li>
          ))}
        </ol>
      </HStack>
      <HStack gap={2} aria-hidden>
        <span className="w-6 shrink-0" />
        <ol className="grid flex-1 grid-cols-14 gap-1 pt-1.5 sm:gap-2">
          {days.map((d, i) => (
            <li
              key={d.day}
              className={cn(
                "text-center",
                (last - i) % 2 === 1 && "max-sm:invisible"
              )}
            >
              <Text
                size="xsm"
                color={i === last ? "primary" : "secondary"}
                weight={i === last ? "semibold" : "normal"}
                className="num whitespace-nowrap"
              >
                {d.label.split(" ")[1]}
              </Text>
            </li>
          ))}
        </ol>
      </HStack>
      <figcaption>
        <VisuallyHidden>
          <table>
            <caption>Orders per day, last 14 days</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Orders</th>
                <th scope="col">Numbers</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.day}>
                  <th scope="row">
                    {d.weekday} {d.label}
                  </th>
                  <td>{d.orders}</td>
                  <td>{d.numbers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </VisuallyHidden>
      </figcaption>
    </figure>
  )
}

/** Three quiet ticks on the left: the round top, half, zero. */
function VStackAxis({ top }: { top: number }) {
  return (
    <span className="flex w-6 shrink-0 flex-col justify-between text-right">
      {[top, top / 2, 0].map((v) => (
        <Text
          key={v}
          type="supporting"
          color="secondary"
          className="num -my-1.5 text-xs leading-none"
        >
          {Number.isInteger(v) ? v : ""}
        </Text>
      ))}
    </span>
  )
}
