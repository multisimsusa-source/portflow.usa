import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { OrderList } from "@/components/portal/order-list"
import { SectionHead } from "@/components/portal/section-head"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { requireDealer } from "@/lib/auth"
import { getContactDetails, logoUrl } from "@/lib/data/public"
import { getDealer, getDealerCarriers, getMonth, getWaiting, ORDER_COLUMNS } from "@/lib/data/portal"
import { money, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

// A layout's title template skips the page in its own segment, so this title is written in full.
export const metadata: Metadata = { title: { absolute: "Home | Portflow portal" } }

export default async function PortalHome() {
  const session = await requireDealer()
  const supabase = await createClient()
  const [dealer, contact, waiting, month, carriers, { data: latest }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    getWaiting(),
    getMonth(session.id),
    getDealerCarriers(session.id),
    supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(6),
  ])
  const orders = latest ?? []
  const funded = dealer.balanceCents > 0

  return (
    <VStack gap={8}>
      <PageHeader
        title={dealer.businessName}
        description={`Signed in as ${session.fullName}`}
        actions={<Button label="New order" variant="primary" href="/portal/new" icon={<Glyph name="plus" />} />}
      />

      <StatGrid>
        <Stat
          label="Balance"
          value={money(dealer.balanceCents)}
          tone={funded ? undefined : "danger"}
          href="/portal/wallet"
          sub={funded ? "Open wallet" : "Add funds to order"}
        />
        <Stat
          label="Numbers waiting"
          value={waiting.numbers}
          tone={waiting.numbers > 0 ? "live" : undefined}
          href={waiting.numbers > 0 ? "/portal/orders?status=processing" : undefined}
          sub={waiting.numbers ? `In ${plural(waiting.orders, "processing order")}` : "Nothing on its way"}
        />
        <Stat label="Delivered" value={month.delivered} sub={`In ${month.month}`} />
        <Stat
          label="Spent"
          value={money(month.spentCents)}
          sub={month.refundedCents ? `In ${month.month}, after ${money(month.refundedCents)} refunded` : `In ${month.month}`}
        />
      </StatGrid>

      <VStack gap={8} className="xl:grid xl:grid-cols-3 xl:items-start">
        <VStack as="section" aria-labelledby="latest" gap={3} className="min-w-0 xl:col-span-2">
          <SectionHead id="latest" title="Latest orders" more={orders.length ? { href: "/portal/orders", label: "All orders" } : undefined} />
          {orders.length ? (
            <OrderList orders={orders} isCompact />
          ) : (
            <Card>
              <EmptyState
                title="No orders yet"
                headingLevel={3}
                description={
                  funded
                    ? "Choose a carrier, zip code, area code and quantity. Numbers appear on the order as they are delivered."
                    : "Your wallet is empty. Send us a payment and its reference, and we add the funds to your wallet."
                }
                actions={
                  funded ? (
                    <Button label="Start an order" href="/portal/new" />
                  ) : (
                    <WhatsAppButton number={contact.whatsapp} message="Hi, I'd like to add funds to my Portflow wallet." />
                  )
                }
              />
            </Card>
          )}
        </VStack>

        <VStack as="section" aria-labelledby="prices" gap={3} className="min-w-0">
          <SectionHead id="prices" title="Your prices" />
          {carriers.length ? (
            <Card padding={0}>
              <List hasDividers>
                {carriers.map((c, i) => (
                  <ListItem
                    key={c.id}
                    href={`/portal/new?carrier=${c.slug}`}
                    startContent={<CarrierMark name={c.name} slug={c.slug} logoUrl={logoUrl(c.logo_path)} index={i} size="sm" />}
                    label={<Text weight="medium">{c.name}</Text>}
                    description={<Text type="supporting">Valid for {plural(c.validity_days, "day")}</Text>}
                    endContent={
                      <Text weight="semibold" className="num">
                        {money(c.price_cents)}
                      </Text>
                    }
                  />
                ))}
              </List>
            </Card>
          ) : (
            <Card>
              <EmptyState title="No carriers open" headingLevel={3} isCompact description="No carrier is taking orders right now. Contact us for availability." />
            </Card>
          )}
          {carriers.length > 0 && (
            <Text type="supporting" as="p">
              Per number. Choose a carrier to start an order with it.
            </Text>
          )}
        </VStack>
      </VStack>
    </VStack>
  )
}
