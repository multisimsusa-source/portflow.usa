"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { List, ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"
import { DownloadIcon } from "lucide-react"

import { CopyButton } from "@/components/patterns/copy-button"
import { LineStatusTag } from "@/components/patterns/status-tag"
import { calendarDate, phone } from "@/lib/format"
import {
  deliveredRows,
  LINE_HEADER,
  toTsv,
  type ExportLine,
} from "@/lib/line-export"
import { getRealtimeClient } from "@/lib/supabase/browser"
import { cn } from "@/lib/utils"

/** A plain anchor: the exports are file downloads from a route handler, not pages to navigate to. */
const FileLink = (props: React.ComponentProps<"a">) => <a {...props} />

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
  const lineText = (l: Line) => toTsv([[l.phone!, l.account_number!, l.pin!]])
  const validUntil = (l: Line) => (l.valid_until ? calendarDate(l.valid_until) : "-")
  const columnHead = (label: string, i: number, copyLabel: string) => (
    <HStack gap={1} align="center">
      {label}
      <CopyButton text={column(i)} label={copyLabel} iconOnly variant="ghost" size="icon-xs" />
    </HStack>
  )

  return (
    <VStack as="section" aria-labelledby="lines-title" gap={4}>
      <VStack gap={3} className="sm:flex-row sm:items-center sm:justify-between">
        <Heading level={2} id="lines-title">
          Numbers
        </Heading>
        <HStack gap={2} wrap="wrap">
          <CopyButton text={() => toTsv([[...LINE_HEADER], ...rows])} label="Copy all" size="md" />
          <Button
            label="Excel"
            icon={<Icon icon={DownloadIcon} />}
            href={rows.length ? `/api/export/${number}?format=xlsx` : undefined}
            isDisabled={!rows.length}
            as={FileLink}
          />
          <Button
            label="CSV"
            icon={<Icon icon={DownloadIcon} />}
            href={rows.length ? `/api/export/${number}?format=csv` : undefined}
            isDisabled={!rows.length}
            as={FileLink}
          />
        </HStack>
      </VStack>

      <Card padding={0} className="md:hidden">
        <List hasDividers>
          {lines.map((l) => (
            <ListItem
              key={l.id}
              className={cn(arrived.has(l.id) && "animate-line-arrive")}
              label={
                <HStack gap={3} justify="between" align="center">
                  <Text type="supporting">
                    Line <Text type="inherit" className="num">{l.position}</Text>
                  </Text>
                  <LineStatusTag status={l.status as "waiting"} />
                </HStack>
              }
              description={
                l.status === "delivered" ? (
                  <VStack gap={3} paddingBlockStart={2}>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                      <dt>
                        <Text color="secondary">Phone</Text>
                      </dt>
                      <dd>
                        <Text weight="semibold" className="num">
                          {phone(l.phone!)}
                        </Text>
                      </dd>
                      <dt>
                        <Text color="secondary">Account</Text>
                      </dt>
                      <dd>
                        <Text className="num">{l.account_number}</Text>
                      </dd>
                      <dt>
                        <Text color="secondary">PIN</Text>
                      </dt>
                      <dd>
                        <Text className="num">{l.pin}</Text>
                      </dd>
                      <dt>
                        <Text color="secondary">Valid until</Text>
                      </dt>
                      <dd>
                        <Text>{validUntil(l)}</Text>
                      </dd>
                    </dl>
                    <CopyButton text={lineText(l)} label="Copy line" variant="secondary" size="md" />
                  </VStack>
                ) : l.status === "refunded" ? (
                  <Text type="supporting" as="p">
                    {l.refund_reason ?? "Refunded to your wallet."}
                  </Text>
                ) : undefined
              }
            />
          ))}
        </List>
      </Card>

      <Card padding={0} className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col" className="w-14">
                Line
              </TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("Phone number", 0, "Copy phone numbers")}</TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("Account number", 1, "Copy account numbers")}</TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("PIN", 2, "Copy PINs")}</TableHeaderCell>
              <TableHeaderCell scope="col">Valid until</TableHeaderCell>
              <TableHeaderCell scope="col">Status</TableHeaderCell>
              <TableHeaderCell scope="col" className="w-24">
                <VisuallyHidden>Copy</VisuallyHidden>
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((l) => (
              <TableRow key={l.id} className={cn(arrived.has(l.id) && "animate-line-arrive")}>
                <TableCell>
                  <Text color="secondary" className="num">
                    {l.position}
                  </Text>
                </TableCell>
                {l.status === "delivered" ? (
                  <>
                    <TableCell>
                      <Text weight="semibold" className="num">
                        {phone(l.phone!)}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Text className="num">{l.account_number}</Text>
                    </TableCell>
                    <TableCell>
                      <Text className="num">{l.pin}</Text>
                    </TableCell>
                    <TableCell>
                      <Text>{validUntil(l)}</Text>
                    </TableCell>
                  </>
                ) : (
                  <TableCell colSpan={4}>
                    <Text color="secondary">
                      {l.status === "refunded" ? (l.refund_reason ?? "Refunded to your wallet.") : "Waiting for this number."}
                    </Text>
                  </TableCell>
                )}
                <TableCell>
                  <LineStatusTag status={l.status as "waiting"} />
                </TableCell>
                <TableCell>
                  {l.status === "delivered" && (
                    <CopyButton text={lineText(l)} label={`Copy line ${l.position}`} iconOnly variant="ghost" size="icon-sm" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Text type="supporting" as="p">
        Copies are tab-separated, so they paste into separate cells in Excel or Google Sheets.
      </Text>
    </VStack>
  )
}
