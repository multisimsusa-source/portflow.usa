import type { Metadata } from "next"

import { LEGAL_UPDATED, LegalContact, LegalHeading, LegalList, LegalPage, LegalText } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Refund policy", alternates: { canonical: "/refund-policy" } }

export default async function RefundPolicyPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Refund policy" updated={LEGAL_UPDATED} lead="You pay only for the numbers you receive. Unfilled and faulty numbers are refunded to your wallet.">
      <LegalHeading>1. Numbers we cannot fill</LegalHeading>
      <LegalText>If we can&apos;t fill some or all of the numbers in an order, for example because the area code you asked for isn&apos;t available, the cost of those numbers goes back to your wallet automatically. Those lines are marked Refunded and the refund appears in your wallet history.</LegalText>

      <LegalHeading>2. A delivered number that does not work</LegalHeading>
      <LegalText>If a delivered number doesn&apos;t work, send us the order number before its valid-until date. We check the number and refund it to your wallet if it&apos;s faulty.</LegalText>

      <LegalHeading>3. Where refunds go</LegalHeading>
      <LegalText>Refunds for orders go to your wallet, not your bank account, so you can reorder right away.</LegalText>

      <LegalHeading>4. Wallet balance</LegalHeading>
      <LegalText>If you close your dealer account, contact us about any unused balance. We&apos;ll agree with you how and when it&apos;s returned.</LegalText>

      <LegalHeading>5. What is not refunded</LegalHeading>
      <LegalList
        items={[
          "Numbers that were delivered and worked, including numbers not used before their valid-until date.",
          "Numbers reported as faulty after their valid-until date.",
        ]}
      />

      <LegalHeading>6. Contact</LegalHeading>
      <LegalContact lead="Refund enquiries" email={email} />
    </LegalPage>
  )
}
