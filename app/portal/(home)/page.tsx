import type { Metadata } from "next"
import NextLink from "next/link"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { FitFigure, WaitingField } from "@/components/portal/bento"
import { CarrierDeck } from "@/components/portal/carrier-deck"
import { OrderList } from "@/components/portal/order-list"
import { PortalNotice } from "@/components/portal/portal-notice"
import { SectionHead } from "@/components/portal/section-head"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { requireDealer } from "@/lib/auth"
import { getContactDetails, logoUrl } from "@/lib/data/public"
import { getDealer, getDealerCarriers, getMonth, getWaiting, ORDER_COLUMNS } from "@/lib/data/portal"
import { money, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: { absolute: "Home | PortFlow USA portal" } }

export default async function PortalHome() {
  const session = await requireDealer()
  const supabase = await createClient()
  const [dealer, contact, waiting, month, carriers, { data: latest }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    getWaiting(),
    getMonth(),
    getDealerCarriers(session.id),
    supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(6),
  ])
  const orders = latest ?? []
  const funded = dealer.balanceCents > 0

  return (
    <VStack gap={8} className="portal-page">
      <PageHeader
        title={dealer.businessName}
        description={`Signed in as ${session.fullName}`}
        actions={
          funded ? (
            <Button label="New order" variant="primary" size="lg" href="/portal/new" icon={<Glyph name="plus" />} />
          ) : (
            // With nothing in the wallet an order can't be placed, so the main action is paying
            // in: send the payment reference. New order stays one step away.
            <HStack gap={2} wrap="wrap">
              <WhatsAppButton
                variant="primary"
                label="Send a payment reference"
                number={contact.whatsapp}
                message="Hi, I've sent a payment for my PortFlow USA wallet. Reference: "
              />
              <Button label="New order" href="/portal/new" icon={<Glyph name="plus" />} />
            </HStack>
          )
        }
      />

      <dl className="portal-home">
        <VStack className="surface-bright portal-hero">
          <span aria-hidden className="portal-bars" />
          <dt className="relative">
            <Text size="lg" weight="semibold" color="inherit">
              Balance
            </Text>
          </dt>
          <dd className="relative mt-auto">
            <FitFigure cents={dealer.balanceCents} size="xl" />
          </dd>
          <dd className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-5 md:pt-7">
            <Text weight="medium" color="inherit">
              {funded ? "Orders are paid from this balance" : "Add funds to order"}
            </Text>
            <Button label="Open wallet" href="/portal/wallet" size="lg" endContent={<Glyph name="arrowRight" size="sm" />} />
          </dd>
        </VStack>

        <WaitingTile numbers={waiting.numbers} orders={waiting.orders} />

        <VStack className="panel portal-tile portal-delivered">
          <dt>
            <Text weight="medium" color="secondary">Delivered</Text>
          </dt>
          <dd className="mt-auto pt-4">
            <FitFigure value={month.delivered} size="lg" />
          </dd>
          <dd className="pt-2">
            <Text type="supporting">{`In ${month.month}`}</Text>
          </dd>
        </VStack>

        <VStack className="panel portal-tile portal-spent">
          <dt>
            <Text weight="medium" color="secondary">Spent</Text>
          </dt>
          <dd className="mt-auto pt-4">
            <FitFigure cents={month.spentCents} size="lg" />
          </dd>
          <dd className="pt-2">
            <Text type="supporting">
              {month.refundedCents ? `In ${month.month}, after ${money(month.refundedCents)} refunded` : `In ${month.month}`}
            </Text>
          </dd>
        </VStack>
      </dl>

      <VStack as="section" aria-labelledby="prices" gap={5}>
        <SectionHead
          id="prices"
          title="Your prices"
          description={carriers.length ? "Per number. Choose a carrier to start an order with it." : undefined}
        />
        {carriers.length ? (
          <CarrierDeck
            carriers={carriers.map((c) => ({
              id: c.id,
              slug: c.slug,
              name: c.name,
              logoUrl: logoUrl(c.logo_path),
              priceCents: c.price_cents,
              validityDays: c.validity_days,
            }))}
          />
        ) : (
          <PortalNotice title="No carriers open" headingLevel={3} description="No carrier is taking orders right now. Contact us for availability." />
        )}
      </VStack>

      <VStack as="section" aria-labelledby="latest" gap={5}>
        <SectionHead id="latest" title="Latest orders" more={orders.length ? { href: "/portal/orders", label: "All orders" } : undefined} />
        {orders.length ? (
          <OrderList orders={orders} />
        ) : (
          <PortalNotice
            title="No orders yet"
            headingLevel={3}
            description={
              funded
                ? "Choose a carrier, zip code, area code and quantity. Numbers appear on the order as they are delivered."
                : "Your wallet is empty. Send us a payment and its reference, and we add the funds to your wallet."
            }
            actions={funded ? <Button label="Start an order" href="/portal/new" /> : undefined}
          />
        )}
      </VStack>
    </VStack>
  )
}

/** Work on its way: the count at full height over one dot per number; the whole tile opens those orders. */
function WaitingTile({ numbers, orders }: { numbers: number; orders: number }) {
  const body = (
    <>
      <dt className="relative">
        <Text weight="medium" color="secondary">
          Numbers waiting
        </Text>
      </dt>
      <dd className="portal-waiting-dots">
        <WaitingField count={numbers} />
      </dd>
      <dd className="portal-waiting-figure">
        <FitFigure value={numbers} size="xl" className={numbers > 0 ? "text-live-ink" : undefined} />
      </dd>
      <dd className="portal-waiting-sub">
        <Text type="supporting">{numbers ? `In ${plural(orders, "processing order")}` : "Nothing on its way"}</Text>
      </dd>
    </>
  )
  return numbers > 0 ? (
    <NextLink
      href="/portal/orders?status=processing"
      className="panel panel-live panel-lift portal-tile portal-waiting focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {body}
    </NextLink>
  ) : (
    <VStack className="panel portal-tile portal-waiting">{body}</VStack>
  )
}
