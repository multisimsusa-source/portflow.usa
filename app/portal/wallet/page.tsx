import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { LedgerTable } from "@/components/patterns/ledger-table"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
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
    <VStack gap={8}>
      <PageHeader title="Wallet" />
      <Card>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <VStack gap={2}>
            <Text color="secondary">Balance</Text>
            <Text size="4xl" weight="semibold" className="num leading-none">
              {money(dealer.balanceCents)}
            </Text>
          </VStack>
          <div className="flex max-w-md flex-col gap-3 md:items-end md:text-right">
            <Text type="supporting" as="p">
              To add funds, pay us directly, for example by bank transfer, and send us the reference. We add it here and email you.
            </Text>
            <WhatsAppButton number={contact.whatsapp} message="Hi, I've sent a payment for my Portflow wallet. Reference: " label="Send a payment reference" />
          </div>
        </div>
      </Card>

      <section aria-labelledby="history">
        <VStack gap={4}>
          <Heading level={2} id="history">
            History
          </Heading>
          {entries.length ? (
            <>
              <LedgerTable entries={entries} orderBase="/portal/orders" />
              <Pager page={page} pageSize={PAGE_SIZE} total={total} href={(p) => (p > 1 ? `/portal/wallet?page=${p}` : "/portal/wallet")} />
            </>
          ) : (
            <Card>
              <EmptyState
                title="No wallet activity yet"
                headingLevel={3}
                description="Top-ups, order payments and refunds appear here with the balance after each one."
              />
            </Card>
          )}
        </VStack>
      </section>
    </VStack>
  )
}
