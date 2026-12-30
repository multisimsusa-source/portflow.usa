import { Card } from "@astryxdesign/core/Card"
import { Link } from "@astryxdesign/core/Link"
import { ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { dateTime, money, orderRef } from "@/lib/format"
import type { Database } from "@/lib/database.types"
import { cn } from "@/lib/utils"
import { ListCard } from "@/components/patterns/list-card"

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

const kindLabel = { funds_added: "Funds added", funds_removed: "Funds removed", order_payment: "Order charge", refund: "Refund" } as const
const credit = (k: LedgerEntry["kind"]) => k === "funds_added" || k === "refund"

/** Wallet history: what happened, the signed amount and the balance after it. Shared by the portal and admin. */
export function LedgerTable({ entries, orderBase }: { entries: LedgerEntry[]; orderBase: string }) {
  const what = (e: LedgerEntry) => (
    <VStack gap={0.5}>
      <Text weight="medium">
        {kindLabel[e.kind]}
        {e.order_number && (
          <>
            {" "}
            <Link href={`${orderBase}/${e.order_number}`} className="num">
              {orderRef(e.order_number)}
            </Link>
          </>
        )}
      </Text>
      {(e.reference || e.note) && <Text type="supporting">{[e.reference && `Ref ${e.reference}`, e.note].filter(Boolean).join(". ")}</Text>}
    </VStack>
  )
  const amount = (e: LedgerEntry) => (
    <Text weight="semibold" color={credit(e.kind) ? "inherit" : "primary"} className={cn("num ops-amount", credit(e.kind) && "text-success-ink")}>
      {credit(e.kind) ? "+" : "-"}
      {money(e.amount_cents)}
    </Text>
  )

  return (
    <>
      <ListCard className="md:hidden">
        {entries.map((e) => (
          <ListItem
            key={e.id}
            align="start"
            label={what(e)}
            description={<Text type="supporting">{dateTime(e.created_at)}</Text>}
            endContent={
              <VStack gap={0.5} hAlign="end">
                {amount(e)}
                <Text type="supporting" className="num">
                  {money(e.balance_after_cents)}
                </Text>
              </VStack>
            }
          />
        ))}
      </ListCard>
      <Card padding={0} className="ops-ledger hidden md:block">
        <Table verticalAlign="top">
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col">Date</TableHeaderCell>
              <TableHeaderCell scope="col">Description</TableHeaderCell>
              <TableHeaderCell scope="col" className="text-right">
                Amount
              </TableHeaderCell>
              <TableHeaderCell scope="col" className="text-right">
                Balance after
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((e) => (
              <TableRow key={e.id} data-credit={credit(e.kind) ? "" : undefined}>
                <TableCell>
                  <Text type="supporting">{dateTime(e.created_at)}</Text>
                </TableCell>
                <TableCell>{what(e)}</TableCell>
                <TableCell className="text-right">{amount(e)}</TableCell>
                <TableCell className="text-right">
                  <Text className="num">{money(e.balance_after_cents)}</Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  )
}
