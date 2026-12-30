import { Card } from "@astryxdesign/core/Card"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { ListItem } from "@astryxdesign/core/List"
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { carrierSlug, CarrierTag } from "@/components/patterns/carrier-mark"
import { ListCard } from "@/components/patterns/list-card"
import { OrderStatusTag } from "@/components/patterns/status-tag"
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
export function OrderList({
  orders,
  base = "/portal/orders",
  showDealer = false,
  isCompact = false,
}: {
  orders: OrderRow[]
  base?: string
  showDealer?: boolean
  /** In a narrower dashboard column: the zip column goes, the rest stays. */
  isCompact?: boolean
}) {
  const hideZip = showDealer ? "hidden 2xl:table-cell" : isCompact ? "hidden" : undefined
  // The dashboard's column is narrow until 1536px: the date gives way first.
  const hidePlaced = isCompact ? "hidden 2xl:table-cell" : undefined
  return (
    <>
      {/* With the dealer column the table needs the console's xl width and the portal's lg width; narrower, it reads as rows. */}
      <ListCard className={showDealer ? "xl:hidden" : "lg:hidden"}>
        {orders.map((o) => (
          <ListItem
            key={o.number}
            href={`${base}/${o.number}`}
            data-carrier={carrierSlug(o.carrier_name)}
            className="portal-row"
            label={
              <HStack gap={3} justify="between" align="center">
                <Text weight="semibold" className="num">
                  {orderRef(o.number)}
                </Text>
                <OrderStatusTag status={o.status} />
              </HStack>
            }
            description={
              <VStack gap={1}>
                <HStack gap={3} justify="between" align="center">
                  <Text>
                    {showDealer && <Text type="inherit" weight="medium">{o.dealer_name}: </Text>}
                    {o.quantity} {o.carrier_name} <Text type="inherit" color="secondary">in</Text> <Text type="inherit" className="num">{o.area_code}</Text>
                  </Text>
                  <Text weight="medium" className="num">
                    {money(o.total_cents)}
                  </Text>
                </HStack>
                {/* The date never splits; the progress takes the squeeze and wraps right-aligned. */}
                <HStack gap={3} justify="between" align="start">
                  <Text type="supporting" className="shrink-0 whitespace-nowrap">
                    {date(o.created_at)}
                  </Text>
                  <Text type="inherit" className="min-w-0 text-right">
                    <Progress order={o} />
                  </Text>
                </HStack>
              </VStack>
            }
          />
        ))}
      </ListCard>

      <Card padding={0} className={cn("portal-orders", showDealer ? "hidden xl:block" : "hidden lg:block")}>
        <Table hasHover>
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell scope="col">Order</TableHeaderCell>
              <TableHeaderCell scope="col" className={hidePlaced}>
                Placed
              </TableHeaderCell>
              {showDealer && <TableHeaderCell scope="col">Dealer</TableHeaderCell>}
              <TableHeaderCell scope="col">Carrier</TableHeaderCell>
              <TableHeaderCell scope="col" className={hideZip}>
                Zip
              </TableHeaderCell>
              <TableHeaderCell scope="col">Area code</TableHeaderCell>
              <TableHeaderCell scope="col">Numbers</TableHeaderCell>
              <TableHeaderCell scope="col" className="text-right">
                Total
              </TableHeaderCell>
              <TableHeaderCell scope="col">Status</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.number} data-carrier={carrierSlug(o.carrier_name)} className="relative">
                {/* Order, date, total and status never wrap; the numbers column takes the squeeze. */}
                <TableCell className="whitespace-nowrap">
                  {/* The link covers the whole row, so any cell opens the order. */}
                  <Link href={`${base}/${o.number}`} weight="semibold" className="num after:absolute after:inset-0">
                    {orderRef(o.number)}
                  </Link>
                </TableCell>
                <TableCell className={cn("whitespace-nowrap", hidePlaced)}>
                  <Text color="secondary">{date(o.created_at)}</Text>
                </TableCell>
                {showDealer && (
                  <TableCell>
                    <Text weight="medium" maxLines={1} className="max-w-48">
                      {o.dealer_name}
                    </Text>
                  </TableCell>
                )}
                <TableCell className="whitespace-nowrap">
                  <CarrierTag name={o.carrier_name} />
                </TableCell>
                <TableCell className={hideZip}>
                  <Text className="num">{o.zip}</Text>
                </TableCell>
                <TableCell>
                  <Text className="num">{o.area_code}</Text>
                </TableCell>
                <TableCell>
                  <Progress order={o} />
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Text weight="medium" className="num">
                    {money(o.total_cents)}
                  </Text>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <OrderStatusTag status={o.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  )
}

/** "38 of 50 delivered", plus refunds when there are any. */
function Progress({ order }: { order: OrderRow }) {
  return (
    <Text>
      {/* Each phrase stays whole; a narrow cell breaks only after the comma. */}
      <Text type="inherit" className="whitespace-nowrap">
        <Text type="inherit" className="num">{order.delivered_count}</Text> of <Text type="inherit" className="num">{order.quantity}</Text>
        <Text type="inherit" color="secondary"> delivered</Text>
      </Text>
      {order.refunded_count > 0 && (
        <>
          ,{" "}
          <Text type="inherit" color="inherit" className="whitespace-nowrap text-danger-ink">
            <Text type="inherit" color="inherit" className="num">{order.refunded_count}</Text> refunded
          </Text>
        </>
      )}
    </Text>
  )
}
