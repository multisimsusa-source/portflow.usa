"use client"

import { createContext, use, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { ListItem } from "@astryxdesign/core/List"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { StatusDot } from "@astryxdesign/core/StatusDot"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"

import { ListCard } from "@/components/patterns/list-card"
import { useNotify } from "@/components/patterns/notify"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { LineStatusTag, OrderStatusTag } from "@/components/patterns/status-tag"
import { CopyAction, ExportLinks } from "@/components/portal/feedback"
import { calendarDate, money, phone, plural } from "@/lib/format"
import { deliveredRows, LINE_HEADER, toTsv, type ExportLine } from "@/lib/line-export"
import { getRealtimeClient } from "@/lib/supabase/browser"
import { cn } from "@/lib/utils"

export type Line = ExportLine & { id: number; refund_reason: string | null }

type Link = "connecting" | "live" | "reconnecting"

type OrderStatus = "processing" | "completed" | "partly_completed" | "refunded"
type LiveOrderValue = { lines: Line[]; arrived: Set<number>; announce: string; link: Link }

const LiveOrderContext = createContext<LiveOrderValue | null>(null)

function useLiveOrder() {
  const value = use(LiveOrderContext)
  if (!value) throw new Error("Wrap the order page in <LiveOrder>.")
  return value
}

/**
 * One order, kept live: each line changes in place the moment it is filled or refunded, and
 * the status tag, the figures and the lines all read the same live state, so they change in
 * the same frame. The page data (balance, status) refreshes once things settle. After a drop,
 * or when a phone wakes the tab, the page catches up on anything it missed. When the last
 * waiting number lands, a toast says the order is done.
 */
export function LiveOrder({ orderId, initial, children }: { orderId: string; initial: Line[]; children: React.ReactNode }) {
  const router = useRouter()
  const notify = useNotify()
  const [lines, setLines] = useState(initial)
  const [arrived, setArrived] = useState<Set<number>>(new Set())
  const [announce, setAnnounce] = useState("")
  const [link, setLink] = useState<Link>("connecting")
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const lost = useRef(false)

  // Fresh server data (after a refresh) replaces local state; lines that turned delivered
  // in between get the same arrival as a live update.
  const [seen, setSeen] = useState(initial)
  if (initial !== seen) {
    const before = new Map(lines.map((l) => [l.id, l.status]))
    const landed = initial.filter((l) => l.status === "delivered" && before.get(l.id) === "waiting")
    setSeen(initial)
    setLines(initial)
    if (landed.length) {
      setArrived((s) => new Set([...s, ...landed.map((l) => l.id)]))
      setAnnounce(landed.length === 1 ? `Line ${landed[0]!.position} delivered` : `${landed.length} lines delivered`)
    }
  }

  useEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    const refreshSoon = (ms = 800) => {
      clearTimeout(refreshTimer.current)
      refreshTimer.current = setTimeout(() => router.refresh(), ms)
    }
    const onOffline = () => {
      lost.current = true
      setLink("reconnecting")
    }
    let joined: () => boolean = () => false
    // Back online: catch up now; if the channel never dropped, it is live again at once.
    const onOnline = () => {
      refreshSoon(0)
      if (joined()) {
        lost.current = false
        setLink("live")
      }
    }
    window.addEventListener("online", onOnline)
    // A phone that slept may have missed updates; read the order again when it comes back.
    const onVisible = () => document.visibilityState === "visible" && refreshSoon(0)
    window.addEventListener("offline", onOffline)
    document.addEventListener("visibilitychange", onVisible)

    getRealtimeClient()
      .then((supabase) => {
        if (cancelled) return
        const channel = supabase
          .channel(`order-lines-${orderId}`)
          .on(
            "postgres_changes",
            { event: "UPDATE", schema: "public", table: "order_lines", filter: `order_id=eq.${orderId}` },
            (payload) => {
              const next = payload.new as Line
              setLines((current) => current.map((l) => (l.id === next.id ? { ...l, ...next } : l)))
              if (next.status === "delivered") {
                setArrived((s) => new Set(s).add(next.id))
                setAnnounce(`Line ${next.position} delivered`)
              }
              refreshSoon()
            }
          )
          .subscribe((status) => {
            if (status === "SUBSCRIBED") {
              setLink("live")
              // Every join, the first included: a fill between the server render (or the drop)
              // and now sent no event this channel heard, so read the order again.
              refreshSoon(0)
              lost.current = false
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
              if (cancelled) return
              lost.current = true
              setLink("reconnecting")
            }
          })
        joined = () => channel.state === "joined"
        cleanup = () => supabase.removeChannel(channel)
      })
      .catch(() => !cancelled && setLink("reconnecting"))

    return () => {
      cancelled = true
      clearTimeout(refreshTimer.current)
      window.removeEventListener("offline", onOffline)
      window.removeEventListener("online", onOnline)
      document.removeEventListener("visibilitychange", onVisible)
      cleanup()
    }
  }, [orderId, router])

  // The last waiting number landed while the page was open: say the order is done.
  const waitingCount = lines.filter((l) => l.status === "waiting").length
  const wasWaiting = useRef(waitingCount)
  useEffect(() => {
    const before = wasWaiting.current
    wasWaiting.current = waitingCount
    if (before === 0 || waitingCount > 0) return
    const delivered = lines.filter((l) => l.status === "delivered").length
    const refunded = lines.length - delivered
    notify.success(
      refunded === 0
        ? `All ${plural(delivered, "number")} delivered.`
        : delivered === 0
          ? `Order refunded. ${plural(refunded, "number")} went back to your wallet.`
          : `Order done: ${delivered} delivered, ${refunded} refunded to your wallet.`,
      { id: "order-done" }
    )
  }, [waitingCount, lines, notify])

  const value = useMemo(() => ({ lines, arrived, announce, link }), [lines, arrived, announce, link])
  return <LiveOrderContext value={value}>{children}</LiveOrderContext>
}

/** The order's status tag, from the live lines once all of them are known. */
export function LiveOrderStatus({ status, quantity }: { status: OrderStatus; quantity: number }) {
  const { lines } = useLiveOrder()
  if (lines.length !== quantity) return <OrderStatusTag status={status} />
  const waiting = lines.some((l) => l.status === "waiting")
  const refunded = lines.filter((l) => l.status === "refunded").length
  const live: OrderStatus = waiting ? "processing" : refunded === 0 ? "completed" : refunded === lines.length ? "refunded" : "partly_completed"
  return <OrderStatusTag status={live} />
}

/** Delivered, waiting, refunded and paid, counted from the same live lines as the table. */
export function LiveOrderStats({ quantity, unitPriceCents, totalCents }: { quantity: number; unitPriceCents: number; totalCents: number }) {
  const { lines } = useLiveOrder()
  const delivered = lines.filter((l) => l.status === "delivered").length
  const refunded = lines.filter((l) => l.status === "refunded").length
  const waiting = quantity - delivered - refunded
  return (
    <StatGrid>
      <Stat label="Delivered" value={delivered} of={quantity} />
      <Stat label="Waiting" value={waiting} tone={waiting > 0 ? "live" : undefined} />
      <Stat label="Refunded" value={refunded} sub={refunded ? `${money(refunded * unitPriceCents)} refunded to your wallet` : undefined} />
      <Stat label="Total paid" value={money(totalCents)} sub={`${money(unitPriceCents)} each`} />
    </StatGrid>
  )
}

/**
 * The lines of one order, from <LiveOrder>. While numbers are waiting, the heading says
 * whether the live connection is up.
 */
export function OrderLines({ number }: { number: number }) {
  const { lines, arrived, announce, link } = useLiveOrder()
  const rows = useMemo(() => deliveredRows(lines), [lines])
  const waiting = lines.some((l) => l.status === "waiting")
  const column = (i: number) => () => rows.map((r) => r[i]).join("\n")
  const lineText = (l: Line) => toTsv([[l.phone!, l.account_number!, l.pin!]])
  const validUntil = (l: Line) => (l.valid_until ? calendarDate(l.valid_until) : "-")
  const columnHead = (label: string, i: number, copyLabel: string, what: string) => (
    // -my-2: the 40px copy button overhangs the header's padding, so this header row stays as
    // tall as every other table's.
    <HStack gap={1} align="center" className="-my-2">
      {label}
      <CopyAction text={column(i)} label={copyLabel} done={`Copied ${plural(rows.length, what)}`} isIconOnly variant="ghost" size="sm" isDisabled={!rows.length} />
    </HStack>
  )

  return (
    <VStack as="section" aria-labelledby="lines-title" gap={4}>
      <VisuallyHidden aria-live="polite">{announce}</VisuallyHidden>
      <VStack gap={3} className="sm:flex-row sm:items-center sm:justify-between">
        <HStack gap={3} align="center" wrap="wrap">
          <Heading level={2} id="lines-title">
            Numbers
          </Heading>
          {waiting && <LiveStatus link={link} />}
        </HStack>
        <HStack gap={2} wrap="wrap">
          <CopyAction
            text={() => toTsv([[...LINE_HEADER], ...rows])}
            label="Copy all"
            done={`Copied ${plural(rows.length, "line")} with headings`}
            isDisabled={!rows.length}
          />
          <ExportLinks number={number} isDisabled={!rows.length} />
        </HStack>
      </VStack>

      <ListCard className="md:hidden">
        {lines.map((l) => (
          <ListItem
            key={l.id}
            className={cn(arrived.has(l.id) && "motion-wash")}
            label={
              <HStack gap={3} justify="between" align="center">
                <Text type="supporting">
                  Line{" "}
                  <Text type="inherit" className="num">
                    {l.position}
                  </Text>
                </Text>
                <LineStatusTag status={l.status as "waiting"} />
              </HStack>
            }
            description={
              l.status === "delivered" ? (
                <VStack gap={3} paddingBlockStart={2}>
                  <MetadataList label={{ width: "8.5rem" }}>
                    <MetadataListItem label="Phone number">
                      <Text weight="semibold" className="num">
                        {phone(l.phone!)}
                      </Text>
                    </MetadataListItem>
                    <MetadataListItem label="Account number">
                      <Text className="num">{l.account_number}</Text>
                    </MetadataListItem>
                    <MetadataListItem label="PIN">
                      <Text className="num">{l.pin}</Text>
                    </MetadataListItem>
                    <MetadataListItem label="Valid until">
                      <Text>{validUntil(l)}</Text>
                    </MetadataListItem>
                  </MetadataList>
                  <CopyAction text={lineText(l)} label="Copy line" done={`Copied line ${l.position}`} />
                </VStack>
              ) : l.status === "refunded" ? (
                <Text type="supporting" as="p">
                  {l.refund_reason ?? "Refunded to your wallet."}
                </Text>
              ) : undefined
            }
          />
        ))}
      </ListCard>

      <Card padding={0} className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col" className="w-14">
                Line
              </TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("Phone number", 0, "Copy phone numbers", "phone number")}</TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("Account number", 1, "Copy account numbers", "account number")}</TableHeaderCell>
              <TableHeaderCell scope="col">{columnHead("PIN", 2, "Copy PINs", "PIN")}</TableHeaderCell>
              <TableHeaderCell scope="col">Valid until</TableHeaderCell>
              <TableHeaderCell scope="col">Status</TableHeaderCell>
              <TableHeaderCell scope="col" className="w-16">
                <VisuallyHidden>Copy</VisuallyHidden>
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((l) => (
              <TableRow key={l.id} className={cn(arrived.has(l.id) && "motion-wash")}>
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
                    <CopyAction text={lineText(l)} label={`Copy line ${l.position}`} done={`Copied line ${l.position}`} isIconOnly variant="ghost" size="sm" />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <Text type="supporting" as="p">
        Copied lines are tab-separated and paste into separate spreadsheet columns.
      </Text>
    </VStack>
  )
}

/** Whether delivered numbers will appear without a reload. */
function LiveStatus({ link }: { link: Link }) {
  if (link === "connecting") return null
  const live = link === "live"
  return (
    <HStack gap={1.5} align="center" role="status" className="motion-enter">
      <StatusDot
        variant={live ? "success" : "warning"}
        label={live ? "Live" : "Reconnecting"}
        tooltip={live ? "Numbers appear here as they are delivered" : "Connection lost. Retrying; the page catches up once it is back."}
      />
      <Text type="supporting">{live ? "Live" : "Reconnecting"}</Text>
    </HStack>
  )
}
