"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { DownloadIcon } from "lucide-react"

import { CopyButton } from "@/components/patterns/copy-button"
import { LineStatusTag } from "@/components/patterns/status-tag"
import { buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { calendarDate, phone } from "@/lib/format"
import {
  deliveredRows,
  LINE_HEADER,
  toTsv,
  type ExportLine,
} from "@/lib/line-export"
import { getRealtimeClient } from "@/lib/supabase/browser"
import { cn } from "@/lib/utils"

export type Line = ExportLine & { id: number; refund_reason: string | null }

/**
 * The lines of one order, kept live: each line changes in place the moment it is filled or
 * refunded, and the page data (status, balance) refreshes once things settle.
 */
export function OrderLines({
  orderId,
  number,
  initial,
}: {
  orderId: string
  number: number
  initial: Line[]
}) {
  const router = useRouter()
  const [lines, setLines] = useState(initial)
  const [arrived, setArrived] = useState<Set<number>>(new Set())
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    getRealtimeClient().then((supabase) => {
      if (cancelled) return
      const channel = supabase
        .channel(`order-lines-${orderId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "order_lines",
            filter: `order_id=eq.${orderId}`,
          },
          (payload) => {
            const next = payload.new as Line
            setLines((current) =>
              current.map((l) => (l.id === next.id ? { ...l, ...next } : l))
            )
            if (next.status === "delivered")
              setArrived((s) => new Set(s).add(next.id))
            clearTimeout(refreshTimer.current)
            refreshTimer.current = setTimeout(() => router.refresh(), 800)
          }
        )
        .subscribe((status, err) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT")
            console.error(
              `[realtime] order lines ${status}`,
              err?.message ?? ""
            )
          if (process.env.NODE_ENV !== "production")
            console.info(`[realtime] order lines ${status}`)
        })
      cleanup = () => supabase.removeChannel(channel)
    })
    return () => {
      cancelled = true
      clearTimeout(refreshTimer.current)
      cleanup()
    }
  }, [orderId, router])

  const rows = useMemo(() => deliveredRows(lines), [lines])
  const column = (i: number) => () => rows.map((r) => r[i]).join("\n")

  return (
    <section aria-labelledby="lines-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="lines-title" className="type-title text-xl">
          Numbers
        </h2>
        <div className="flex flex-wrap gap-2">
          <CopyButton
            text={() => toTsv([[...LINE_HEADER], ...rows])}
            label="Copy all"
          />
          <a
            href={`/api/export/${number}?format=xlsx`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              !rows.length && "pointer-events-none opacity-50"
            )}
            aria-disabled={!rows.length}
          >
            <DownloadIcon data-icon="inline-start" />
            Excel
          </a>
          <a
            href={`/api/export/${number}?format=csv`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              !rows.length && "pointer-events-none opacity-50"
            )}
            aria-disabled={!rows.length}
          >
            <DownloadIcon data-icon="inline-start" />
            CSV
          </a>
        </div>
      </div>

      <ul className="divide-y rounded-lg border bg-card md:hidden">
        {lines.map((l) => (
          <li
            key={l.id}
            className={cn(
              "flex flex-col gap-2 px-4 py-3",
              arrived.has(l.id) && "animate-line-arrive"
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                Line <span className="num">{l.position}</span>
              </span>
              <LineStatusTag status={l.status as "waiting"} />
            </div>
            {l.status === "delivered" ? (
              <>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="num font-semibold">{phone(l.phone!)}</dd>
                  <dt className="text-muted-foreground">Account</dt>
                  <dd className="num">{l.account_number}</dd>
                  <dt className="text-muted-foreground">PIN</dt>
                  <dd className="num">{l.pin}</dd>
                  <dt className="text-muted-foreground">Valid until</dt>
                  <dd>{l.valid_until ? calendarDate(l.valid_until) : "-"}</dd>
                </dl>
                <CopyButton
                  text={toTsv([[l.phone!, l.account_number!, l.pin!]])}
                  label="Copy line"
                  variant="secondary"
                />
              </>
            ) : l.status === "refunded" ? (
              <p className="text-sm text-muted-foreground">
                {l.refund_reason ?? "Refunded to your wallet."}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 pl-4">Line</TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  Phone number
                  <CopyButton
                    text={column(0)}
                    label="Copy phone numbers"
                    iconOnly
                    variant="ghost"
                    size="icon-xs"
                  />
                </span>
              </TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  Account number
                  <CopyButton
                    text={column(1)}
                    label="Copy account numbers"
                    iconOnly
                    variant="ghost"
                    size="icon-xs"
                  />
                </span>
              </TableHead>
              <TableHead>
                <span className="inline-flex items-center gap-1">
                  PIN
                  <CopyButton
                    text={column(2)}
                    label="Copy PINs"
                    iconOnly
                    variant="ghost"
                    size="icon-xs"
                  />
                </span>
              </TableHead>
              <TableHead>Valid until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-24 pr-4">
                <span className="sr-only">Copy</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((l) => (
              <TableRow
                key={l.id}
                className={cn(arrived.has(l.id) && "animate-line-arrive")}
              >
                <TableCell className="num pl-4 text-muted-foreground">
                  {l.position}
                </TableCell>
                {l.status === "delivered" ? (
                  <>
                    <TableCell className="num font-semibold">
                      {phone(l.phone!)}
                    </TableCell>
                    <TableCell className="num">{l.account_number}</TableCell>
                    <TableCell className="num">{l.pin}</TableCell>
                    <TableCell>
                      {l.valid_until ? calendarDate(l.valid_until) : "-"}
                    </TableCell>
                  </>
                ) : (
                  <TableCell colSpan={4} className="text-muted-foreground">
                    {l.status === "refunded"
                      ? (l.refund_reason ?? "Refunded to your wallet.")
                      : "Waiting for this number."}
                  </TableCell>
                )}
                <TableCell>
                  <LineStatusTag status={l.status as "waiting"} />
                </TableCell>
                <TableCell className="pr-4">
                  {l.status === "delivered" && (
                    <CopyButton
                      text={toTsv([[l.phone!, l.account_number!, l.pin!]])}
                      label={`Copy line ${l.position}`}
                      iconOnly
                      variant="ghost"
                      size="icon-sm"
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-xs text-muted-foreground">
        Copies are tab-separated, so they paste into separate cells in Excel or
        Google Sheets.
      </p>
    </section>
  )
}
