import type { Metadata } from "next"

import { LedgerTable } from "@/components/patterns/ledger-table"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { requireDealer } from "@/lib/auth"
import { getLedgerPage } from "@/lib/data/ledger"
import { getDealer } from "@/lib/data/portal"
import { getContactDetails } from "@/lib/data/public"
import { money } from "@/lib/format"

export const metadata: Metadata = { title: "Wallet" }

const PAGE_SIZE = 25

export default async function WalletPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await requireDealer()
  const page = pageOf((await searchParams).page)
  const [dealer, contact, { entries, total }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    getLedgerPage(session.id, page, PAGE_SIZE),
  ])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Wallet" />
      <div className="flex flex-col gap-5 rounded-lg border bg-card p-5 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">Balance</span>
          <span className="num text-[2.25rem] leading-none font-semibold">{money(dealer.balanceCents)}</span>
        </div>
        <div className="flex max-w-md flex-col gap-3 md:items-end md:text-right">
          <p className="text-sm text-muted-foreground">
            To add funds, pay us directly, for example by bank transfer, and send us the reference. We add it here and email you.
          </p>
          <WhatsAppButton number={contact.whatsapp} message="Hi, I've sent a payment for my Portflow wallet. Reference: " label="Send a payment reference" />
        </div>
      </div>

      <section aria-labelledby="history" className="flex flex-col gap-4">
        <h2 id="history" className="type-title text-xl">
          History
        </h2>
        {entries.length ? (
          <>
            <LedgerTable entries={entries} orderBase="/portal/orders" />
            <Pager page={page} pageSize={PAGE_SIZE} total={total} href={(p) => (p > 1 ? `/portal/wallet?page=${p}` : "/portal/wallet")} />
          </>
        ) : (
          <Empty className="rounded-lg border bg-card">
            <EmptyHeader>
              <EmptyTitle>No wallet activity yet</EmptyTitle>
              <EmptyDescription>Top-ups, order payments and refunds appear here with the balance after each one.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>
    </div>
  )
}
