import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { LedgerTable } from "@/components/patterns/ledger-table"
import { Stat, StatGrid } from "@/components/patterns/stat"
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

export default async function WalletPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const session = await requireDealer()
  const page = pageOf((await searchParams).page)
  const [dealer, contact, { entries, total }] = await Promise.all([
    getDealer(session.id),
    getContactDetails(),
    getLedgerPage(session.id, page, PAGE_SIZE),
  ])

  return (
    <VStack gap={8}>
      <PageHeader title="Wallet" description="Your balance and every charge, refund and payment." />
      <StatGrid columns={2}>
        <Stat
          label="Balance"
          value={money(dealer.balanceCents)}
          tone={dealer.balanceCents <= 0 ? "danger" : undefined}
          sub="Orders are paid from this balance"
        />
        <VStack gap={3} hAlign="start" className="bg-card px-4 py-3.5">
          <Text type="supporting" as="p">
            To add funds, pay by bank transfer and send us the payment
            reference. We email you when the funds are added.
          </Text>
          <WhatsAppButton
            number={contact.whatsapp}
            message="Hi, I've sent a payment for my PortFlow USA wallet. Reference: "
            label="Send a payment reference"
          />
        </VStack>
      </StatGrid>

      <VStack as="section" aria-labelledby="history" gap={4}>
        <Heading level={2} id="history">
          History
        </Heading>
        {entries.length ? (
          <>
            <LedgerTable entries={entries} orderBase="/portal/orders" />
            <Pager
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              href={(p) =>
                p > 1 ? `/portal/wallet?page=${p}` : "/portal/wallet"
              }
            />
          </>
        ) : (
          <Card>
            <EmptyState
              title="No wallet activity yet"
              headingLevel={3}
              description="Funds added, order charges and refunds appear here with the balance after each one."
            />
          </Card>
        )}
      </VStack>
    </VStack>
  )
}
