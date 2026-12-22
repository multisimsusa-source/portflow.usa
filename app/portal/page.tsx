import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { ArrowRightIcon, PlusIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { OrderList } from "@/components/portal/order-list"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { requireDealer } from "@/lib/auth"
import { getContactDetails } from "@/lib/data/public"
import { getDealer, ORDER_COLUMNS } from "@/lib/data/portal"
import { money, plural } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export default async function PortalHome() {
  const session = await requireDealer()
  const supabase = await createClient()
  const [dealer, contact, { data: latest }, { data: open }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).limit(6),
    supabase.from("orders").select("quantity, delivered_count, refunded_count").eq("status", "processing"),
  ])
  const onTheWay = (open ?? []).reduce((n, o) => n + o.quantity - o.delivered_count - o.refunded_count, 0)
  const orders = latest ?? []

  return (
    <VStack gap={8}>
      <PageHeader
        title={dealer.businessName}
        description={`Signed in as ${session.fullName}`}
        actions={<Button label="New order" variant="primary" size="lg" href="/portal/new" icon={<PlusIcon aria-hidden />} />}
      />

      <dl className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">
        <div className="flex flex-col gap-2 bg-card p-5">
          <dt>
            <Text color="secondary">Balance</Text>
          </dt>
          <dd>
            <Text size="3xl" weight="semibold" className="num leading-none">
              {money(dealer.balanceCents)}
            </Text>
          </dd>
          <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Link href="/portal/wallet">Wallet history</Link>
            <Text type="supporting">To add funds, pay us and send the reference.</Text>
          </dd>
        </div>
        <div className="flex flex-col gap-2 bg-card p-5">
          <dt>
            <Text color="secondary">Numbers on the way</Text>
          </dt>
          <dd>
            <Text size="3xl" weight="semibold" className="num leading-none">
              {onTheWay}
            </Text>
          </dd>
          <dd className="mt-1">
            <Text type="supporting">
              {onTheWay ? `Across ${plural(open?.length ?? 0, "open order")}. They appear in the order as they are filled.` : "Nothing waiting right now."}
            </Text>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="latest">
        <VStack gap={4}>
          <HStack gap={4} justify="between" align="center">
            <Heading level={2} id="latest">
              Latest orders
            </Heading>
            {orders.length > 0 && (
              <Link href="/portal/orders" weight="medium">
                <HStack gap={1} align="center" as="span">
                  All orders
                  <ArrowRightIcon className="size-4" aria-hidden />
                </HStack>
              </Link>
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
                    ? "Pick a carrier, zip code, area code and quantity. Numbers appear in the order as they are filled."
                    : "Add funds first: pay us, for example by bank transfer, and send us the reference. We add it to your wallet."
                }
                actions={
                  dealer.balanceCents > 0 ? (
                    <Button label="Place your first order" variant="primary" href="/portal/new" />
                  ) : (
                    <WhatsAppButton number={contact.whatsapp} message="Hi, I'd like to add funds to my Portflow wallet." />
                  )
                }
              />
            </Card>
          )}
        </VStack>
      </section>
    </VStack>
  )
}
