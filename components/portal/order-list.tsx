import Link from "next/link"

import { OrderStatusTag } from "@/components/patterns/status-tag"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { date, money, orderRef } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Database } from "@/lib/database.types"

export type OrderRow = {
  number: number
  carrier_name: string
  zip: string
  area_code: string
  quantity: number
  delivered_count: number
  refunded_count: number
  total_cents: number
  status: Database["public"]["Enums"]["order_status"]
  created_at: string
  dealer_name?: string
}

/** Orders as a table on wider screens and as stacked rows on phones. Each row opens the order. */
export function OrderList({ orders, base = "/portal/orders", showDealer = false }: { orders: OrderRow[]; base?: string; showDealer?: boolean }) {
  return (
    <>
      <ul className="divide-y rounded-lg border bg-card md:hidden">
        {orders.map((o) => (
          <li key={o.number}>
            <Link href={`${base}/${o.number}`} className="flex flex-col gap-2 px-4 py-3.5 active:bg-muted">
              <div className="flex items-center justify-between gap-3">
                <span className="num font-semibold">{orderRef(o.number)}</span>
                <OrderStatusTag status={o.status} />
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {showDealer && <span className="font-medium">{o.dealer_name}: </span>}
                  {o.quantity} {o.carrier_name} <span className="text-muted-foreground">in</span> <span className="num">{o.area_code}</span>
                </span>
                <span className="num font-medium">{money(o.total_cents)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <span>{date(o.created_at)}</span>
                <Progress order={o} />
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden rounded-lg border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Order</TableHead>
              <TableHead>Placed</TableHead>
              {showDealer && <TableHead>Dealer</TableHead>}
              <TableHead>Carrier</TableHead>
              <TableHead className={showDealer ? "hidden xl:table-cell" : undefined}>Zip</TableHead>
              <TableHead>Area code</TableHead>
              <TableHead>Numbers</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="pr-4">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.number} className="relative">
                <TableCell className="pl-4">
                  <Link href={`${base}/${o.number}`} className="num font-semibold text-primary after:absolute after:inset-0 hover:underline">
                    {orderRef(o.number)}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{date(o.created_at)}</TableCell>
                {showDealer && <TableCell className="max-w-48 truncate font-medium">{o.dealer_name}</TableCell>}
                <TableCell className="font-medium">{o.carrier_name}</TableCell>
                <TableCell className={cn("num", showDealer && "hidden xl:table-cell")}>{o.zip}</TableCell>
                <TableCell className="num">{o.area_code}</TableCell>
                <TableCell>
                  <Progress order={o} />
                </TableCell>
                <TableCell className="num text-right font-medium">{money(o.total_cents)}</TableCell>
                <TableCell className="pr-4">
                  <OrderStatusTag status={o.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )
}

/** "38 of 50 delivered", plus refunds when there are any. */
function Progress({ order }: { order: OrderRow }) {
  return (
    <span className="text-sm">
      <span className="num">{order.delivered_count}</span> of <span className="num">{order.quantity}</span>
      <span className="text-muted-foreground"> delivered</span>
      {order.refunded_count > 0 && (
        <span className="text-danger-ink">
          , <span className="num">{order.refunded_count}</span> refunded
        </span>
      )}
    </span>
  )
}
