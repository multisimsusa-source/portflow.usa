import type { Metadata } from "next"
import { Link } from "@astryxdesign/core/Link"

import { LEGAL_UPDATED, LegalContact, LegalHeading, LegalList, LegalPage, LegalText } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms" } }

const refundPolicy = (
  <Link href="/refund-policy" type="inherit" weight="medium">
    refund policy
  </Link>
)

export default async function TermsPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Terms of service" updated={LEGAL_UPDATED} lead="The rules for using this website and the PortFlow USA dealer portal.">
      <LegalHeading>1. Who we are</LegalHeading>
      <LegalText>PortFlow USA (&ldquo;we&rdquo;, &ldquo;us&rdquo;) supplies port numbers to approved wireless dealers through this website and its dealer portal.</LegalText>

      <LegalHeading>2. Dealer accounts</LegalHeading>
      <LegalList
        items={[
          "Only businesses we approve can open a dealer account. We may decline a request without giving a reason.",
          "You are responsible for everything done with your account. Keep your password private and tell us immediately if you think someone else has used it.",
          <>We may suspend or close an account that breaks these terms or is used unlawfully. Any unused wallet balance is handled under our {refundPolicy}.</>,
        ]}
      />

      <LegalHeading>3. Prices and the wallet</LegalHeading>
      <LegalList
        items={[
          "Prices on the website are standard prices for information. Your price for each carrier is the one shown in your portal when you order.",
          "Orders are paid from your prepaid wallet. You add funds by paying us directly; we add the amount to your wallet once the payment has arrived.",
          "An order is only placed when your balance covers its full total.",
          "We may change prices and carriers at any time. Orders already placed keep the price they were placed at.",
        ]}
      />

      <LegalHeading>4. Orders and delivery</LegalHeading>
      <LegalList
        items={[
          "Each order is for one carrier, one zip code, one area code and a quantity of numbers.",
          "Delivery times shown are usual times, not guarantees. Numbers are delivered to your portal as they are filled.",
          "Each delivered number shows a valid-until date. It is your responsibility to use a number before that date.",
          <>Numbers we cannot fill are refunded to your wallet as set out in the {refundPolicy}.</>,
        ]}
      />

      <LegalHeading>5. Acceptable use</LegalHeading>
      <LegalText>You must use numbers and account details only for lawful purposes and in line with the rules of the carriers you port them into. You must not resell portal access or share account details outside your business.</LegalText>

      <LegalHeading>6. Liability</LegalHeading>
      <LegalText>We supply numbers as delivered by our suppliers. To the extent the law allows, our liability for any order is limited to the amount you paid for it, and we are not liable for indirect losses such as lost profit or carrier promotions you did not receive.</LegalText>

      <LegalHeading>7. Changes</LegalHeading>
      <LegalText>We may update these terms. The date at the top of this page shows when they last changed. Continuing to use the portal after a change means you accept the new terms.</LegalText>

      <LegalHeading>8. Contact</LegalHeading>
      <LegalContact lead="Enquiries about these terms" email={email} />
    </LegalPage>
  )
}
