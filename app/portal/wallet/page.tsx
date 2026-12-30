import type { Metadata } from "next"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { LedgerTable } from "@/components/patterns/ledger-table"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager, pageOf } from "@/components/patterns/pager"
import { PortalNotice } from "@/components/portal/portal-notice"
import { SectionHead } from "@/components/portal/section-head"
import { WalletObject } from "@/components/portal/wallet-object"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { requireDealer } from "@/lib/auth"
import { getLedgerPage } from "@/lib/data/ledger"
import { getDealer } from "@/lib/data/portal"
import { getContactDetails } from "@/lib/data/public"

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
      <WalletObject
        balanceCents={dealer.balanceCents}
        holder={dealer.businessName}
        trend={page === 1 ? entries.map((e) => e.balance_after_cents).reverse() : []}
      >
        <h2 className="portal-title">Add funds</h2>
        <Text as="p" color="secondary" className="max-w-measure-body">
          To add funds, pay by bank transfer and send us the payment
          reference. We email you when the funds are added.
        </Text>
        <WhatsAppButton
          number={contact.whatsapp}
          message="Hi, I've sent a payment for my PortFlow USA wallet. Reference: "
          label="Send a payment reference"
          variant="primary"
          size="lg"
          className="portal-wallet-action"
        />
      </WalletObject>

      <VStack as="section" aria-labelledby="history" gap={5}>
        <SectionHead id="history" title="History" />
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
          <PortalNotice
            title="No wallet activity yet"
            headingLevel={3}
            description="Funds added, order charges and refunds appear here with the balance after each one."
          />
        )}
      </VStack>
    </VStack>
  )
}
