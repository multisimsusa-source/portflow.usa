import Link from "next/link"
import { ArrowRightIcon, PlusIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { OrderList } from "@/components/portal/order-list"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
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
    <div className="flex flex-col gap-8">
      <PageHeader
        title={dealer.businessName}
        description={`Signed in as ${session.fullName}`}
        actions={
          <Link href="/portal/new" className={buttonVariants({ size: "lg" })}>
            <PlusIcon data-icon="inline-start" />
            New order
          </Link>
        }
      />

      <dl className="grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">
        <div className="flex flex-col gap-2 bg-card p-5">
          <dt className="text-sm text-muted-foreground">Balance</dt>
          <dd className="num text-[2rem] leading-none font-semibold">{money(dealer.balanceCents)}</dd>
          <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <Link href="/portal/wallet" className="text-primary underline-offset-4 hover:underline">
              Wallet history
            </Link>
            <span className="text-muted-foreground">To add funds, pay us and send the reference.</span>
          </dd>
        </div>
        <div className="flex flex-col gap-2 bg-card p-5">
          <dt className="text-sm text-muted-foreground">Numbers on the way</dt>
          <dd className="num text-[2rem] leading-none font-semibold">{onTheWay}</dd>
          <dd className="mt-1 text-sm text-muted-foreground">
            {onTheWay ? `Across ${plural(open?.length ?? 0, "open order")}. They appear in the order as they are filled.` : "Nothing waiting right now."}
          </dd>
        </div>
      </dl>

      <section aria-labelledby="latest" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="latest" className="type-title text-xl">
            Latest orders
          </h2>
          {orders.length > 0 && (
            <Link href="/portal/orders" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
              All orders
              <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        {orders.length ? (
          <OrderList orders={orders} />
        ) : (
          <Empty className="rounded-lg border bg-card">
            <EmptyHeader>
              <EmptyTitle>No orders yet</EmptyTitle>
              <EmptyDescription>
                {dealer.balanceCents > 0
                  ? "Pick a carrier, zip code, area code and quantity. Numbers appear in the order as they are filled."
                  : "Add funds first: pay us, for example by bank transfer, and send us the reference. We add it to your wallet."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              {dealer.balanceCents > 0 ? (
                <Link href="/portal/new" className={buttonVariants()}>
                  Place your first order
                </Link>
              ) : (
                <WhatsAppButton number={contact.whatsapp} message="Hi, I'd like to add funds to my Portflow wallet." />
              )}
            </EmptyContent>
          </Empty>
        )}
      </section>
    </div>
  )
}
