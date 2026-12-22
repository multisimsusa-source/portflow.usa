import Link from "next/link"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { dateTime, money, orderRef } from "@/lib/format"
import type { Database } from "@/lib/database.types"
import { cn } from "@/lib/utils"

export type LedgerEntry = {
  id: number
  kind: Database["public"]["Enums"]["ledger_kind"]
  amount_cents: number
  balance_after_cents: number
  reference: string | null
  note: string | null
  created_at: string
  order_number: number | null
}

const kindLabel = { funds_added: "Funds added", funds_removed: "Funds removed", order_payment: "Order", refund: "Refund" } as const
const credit = (k: LedgerEntry["kind"]) => k === "funds_added" || k === "refund"

/** Wallet history: what happened, the signed amount and the balance after it. Shared by the portal and admin. */
export function LedgerTable({ entries, orderBase }: { entries: LedgerEntry[]; orderBase: string }) {
  const what = (e: LedgerEntry) => (
    <span className="flex flex-col">
      <span className="font-medium">
        {kindLabel[e.kind]}
        {e.order_number && (
          <>
            {" "}
            <Link href={`${orderBase}/${e.order_number}`} className="num text-primary underline-offset-4 hover:underline">
              {orderRef(e.order_number)}
            </Link>
          </>
        )}
      </span>
      {(e.reference || e.note) && (
        <span className="text-xs whitespace-normal text-muted-foreground">{[e.reference && `Ref ${e.reference}`, e.note].filter(Boolean).join(". ")}</span>
      )}
    </span>
  )
  const amount = (e: LedgerEntry) => (
    <span className={cn("num font-semibold", credit(e.kind) && "text-success-ink")}>
      {credit(e.kind) ? "+" : "-"}
      {money(e.amount_cents)}
    </span>
  )

  return (
    <>
      <ul className="divide-y rounded-lg border bg-card md:hidden">
        {entries.map((e) => (
          <li key={e.id} className="flex items-start justify-between gap-4 px-4 py-3.5 text-sm">
            <div className="flex min-w-0 flex-col gap-1">
              {what(e)}
              <span className="text-xs text-muted-foreground">{dateTime(e.created_at)}</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {amount(e)}
              <span className="num text-xs text-muted-foreground">{money(e.balance_after_cents)}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden rounded-lg border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Date</TableHead>
              <TableHead>What</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-4 text-right">Balance after</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="pl-4 align-top text-muted-foreground">{dateTime(e.created_at)}</TableCell>
                <TableCell className="align-top">{what(e)}</TableCell>
                <TableCell className="text-right align-top">{amount(e)}</TableCell>
                <TableCell className="num pr-4 text-right align-top">{money(e.balance_after_cents)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}
