"use client"

import NextLink from "next/link"

import { usePressed } from "@/components/patterns/use-pressed"
import { ValueChange } from "@/components/patterns/value-change"
import { cn } from "@/lib/utils"

/**
 * The orders page's status filter as a scoreboard: each status a link with its count set large.
 * Work still processing stands on tangerine; the chosen status is lit. The view lives in the URL.
 */
export function StatusBoard({
  label,
  value,
  tabs,
}: {
  label: string
  value: string
  tabs: {
    value: string
    label: string
    href: string
    count: number
    tone?: "live"
  }[]
}) {
  const [current, press] = usePressed(value)
  return (
    <nav aria-label={label}>
      <ul className="ops-board">
        {tabs.map((t) => (
          <li key={t.value}>
            <NextLink
              href={t.href}
              onClick={(e) => press(e, t.value)}
              aria-current={t.value === current ? "page" : undefined}
              data-live={t.tone === "live" && t.count > 0 ? "" : undefined}
              data-empty={t.count === 0 ? "" : undefined}
              className={cn("ops-board-cell focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}
            >
              <span className="font-semibold">{t.label}</span>{" "}
              <span className="ops-fit block">
                <span
                  className="figure ops-fit-figure block"
                  style={
                    {
                      "--len": Math.max(3, String(t.count).length),
                    } as React.CSSProperties
                  }
                >
                  <ValueChange value={t.count}>{t.count.toLocaleString("en-US")}</ValueChange>
                </span>
              </span>
            </NextLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
