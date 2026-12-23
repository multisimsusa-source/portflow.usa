import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"
import { MoreLink } from "@/components/site/more-link"
import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { OrderList } from "@/components/portal/order-list"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { requireDealer } from "@/lib/auth"
import { getContactDetails } from "@/lib/data/public"
import { getDealer, ORDER_COLUMNS } from "@/lib/data/portal"
import { money, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Home | Portflow portal" } }

export default async function PortalHome() {
  const session = await requireDealer()
  const supabase = await createClient()
  const [dealer, contact, { data: latest }, { data: open }] = await Promise.all(
    [
      getDealer(session.id),
      getContactDetails(),
      supabase
        .from("orders")
        .select(ORDER_COLUMNS)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("orders")
        .select("quantity, delivered_count, refunded_count")
        .eq("status", "processing"),
    ]
  )
  const onTheWay = (open ?? []).reduce(
    (n, o) => n + o.quantity - o.delivered_count - o.refunded_count,
    0
  )
  const orders = latest ?? []

  return (
    <VStack gap={8}>
      <PageHeader
        title={dealer.businessName}
        description={`Signed in as ${session.fullName}`}
        actions={
          // The bar carries New order from md up; below it this is the one visible way in.
          <HStack className="md:hidden">
            <Button
              label="New order"
              variant="primary"
              size="lg"
              href="/portal/new"
              icon={<Glyph name="plus" />}
            />
          </HStack>
        }
      />

      <StatGrid columns={2}>
        <Stat
          label="Balance"
          value={money(dealer.balanceCents)}
          tone={dealer.balanceCents <= 0 ? "danger" : undefined}
          href="/portal/wallet"
          sub="View wallet history"
        />
        <Stat
          label="Numbers waiting"
          value={onTheWay}
          tone={onTheWay > 0 ? "live" : undefined}
          href={onTheWay > 0 ? "/portal/orders?status=processing" : undefined}
          sub={
            onTheWay
              ? `In ${plural(open?.length ?? 0, "processing order")}`
              : "No orders processing"
          }
        />
      </StatGrid>

      <VStack as="section" aria-labelledby="latest" gap={4}>
        <HStack gap={4} justify="between" align="center">
          <Heading level={2} id="latest">
            Latest orders
          </Heading>
          {orders.length > 0 && (
            <MoreLink href="/portal/orders">All orders</MoreLink>
          )}
        </HStack>
        {orders.length ? (
          <OrderList orders={orders} />
        ) : (
          <Card>
            <EmptyState
              title="No orders yet"
              headingLevel={3}
              description={
                dealer.balanceCents > 0
                  ? "Choose a carrier, zip code, area code and quantity. Numbers appear on the order as they are delivered."
                  : "Your wallet is empty. Send us a payment and its reference, and we add the funds to your wallet."
              }
              actions={
                dealer.balanceCents > 0 ? (
                  <Button
                    label="New order"
                    variant="primary"
                    href="/portal/new"
                  />
                ) : (
                  <WhatsAppButton
                    number={contact.whatsapp}
                    message="Hi, I'd like to add funds to my Portflow wallet."
                  />
                )
              }
            />
          </Card>
        )}
      </VStack>
    </VStack>
  )
}
