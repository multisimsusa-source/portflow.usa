import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import { OrderForm } from "@/components/portal/order-form"
import { requireDealer } from "@/lib/auth"
import { getContactDetails, logoUrl } from "@/lib/data/public"
import { getDealer } from "@/lib/data/portal"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "New order" }

export default async function NewOrderPage({ searchParams }: { searchParams: Promise<{ carrier?: string }> }) {
  const session = await requireDealer()
  const supabase = await createClient()
  const [dealer, contact, { data }, { carrier }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    supabase.rpc("dealer_carriers", { p_dealer_id: session.id }),
    searchParams,
  ])
  const carriers = (data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    logoUrl: logoUrl(c.logo_path),
    priceCents: c.price_cents,
    validityDays: c.validity_days,
    deliveryTime: c.delivery_time,
    lineType: c.line_type,
  }))

  return (
    <VStack gap={8}>
      <PageHeader title="New order" description="One carrier, one zip code and one area code per order." />
      {/* A fresh request id per visit: the database places one order per id, so a double submit or a resent request can't charge twice. */}
      {carriers.length ? (
        <OrderForm requestId={crypto.randomUUID()} carriers={carriers} balanceCents={dealer.balanceCents} whatsapp={contact.whatsapp} initialCarrier={carrier} />
      ) : (
        <Card>
          <EmptyState
            title="No carriers available"
            headingLevel={2}
            description="There are no carriers open for ordering right now. Contact us for availability."
          />
        </Card>
      )}
    </VStack>
  )
}
