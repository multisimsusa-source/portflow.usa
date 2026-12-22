import type { Metadata } from "next"

import { LEGAL_UPDATED, LegalContact, LegalHeading, LegalList, LegalPage, LegalText } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Refund policy", alternates: { canonical: "/refund-policy" } }

export default async function RefundPolicyPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Refund policy" updated={LEGAL_UPDATED} lead="You pay for the numbers you receive. Here is how refunds work.">
      <LegalHeading>1. Numbers we cannot fill</LegalHeading>
      <LegalText>If we cannot fill some or all of the numbers in an order, for example because the area code you asked for is not available, the price of those numbers goes back to your wallet automatically. You see those lines marked Refunded and the refund in your wallet history.</LegalText>

      <LegalHeading>2. A delivered number that does not work</LegalHeading>
      <LegalText>If a delivered number does not work, tell us with the order number before its valid-until date. We check it, and if it is faulty we refund that number to your wallet.</LegalText>

      <LegalHeading>3. Where refunds go</LegalHeading>
      <LegalText>Refunds for orders go to your wallet, not to your bank account, so you can order again straight away.</LegalText>

      <LegalHeading>4. Wallet balance</LegalHeading>
      <LegalText>If you close your dealer account, contact us about any unused balance. We agree how and when it is returned with you directly.</LegalText>

      <LegalHeading>5. What is not refunded</LegalHeading>
      <LegalList
        items={[
          "Numbers that were delivered and worked, including numbers not used before their valid-until date.",
          "Numbers reported as faulty after their valid-until date.",
        ]}
      />

      <LegalHeading>6. Contact</LegalHeading>
      <LegalContact lead="Refund questions" email={email} />
    </LegalPage>
  )
}
