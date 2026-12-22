import type { Metadata } from "next"
import Link from "next/link"

import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms" } }

export default async function TermsPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Terms of service" updated={LEGAL_UPDATED} lead="The rules for using this website and the Portflow USA dealer portal.">
      <h2>1. Who we are</h2>
      <p>Portflow USA (&ldquo;we&rdquo;, &ldquo;us&rdquo;) supplies port numbers to approved wireless dealers through this website and its dealer portal.</p>

      <h2>2. Dealer accounts</h2>
      <ul>
        <li>Only businesses we approve can open a dealer account. We may decline a request without giving a reason.</li>
        <li>You are responsible for everything done with your account. Keep your password private and tell us at once if you think someone else has used it.</li>
        <li>We may suspend or close an account that breaks these terms or is used unlawfully. Any unused wallet balance is handled under our <Link href="/refund-policy">refund policy</Link>.</li>
      </ul>

      <h2>3. Prices and the wallet</h2>
      <ul>
        <li>Prices on the website are standard prices for information. Your price for each carrier is the one shown in your portal when you order.</li>
        <li>Orders are paid from your prepaid wallet. You add funds by paying us directly; we add the amount to your wallet once the payment has arrived.</li>
        <li>An order is only placed when your balance covers its full total.</li>
        <li>We may change prices and carriers at any time. Orders already placed keep the price they were placed at.</li>
      </ul>

      <h2>4. Orders and delivery</h2>
      <ul>
        <li>Each order is for one carrier, one zip code, one area code and a quantity of numbers.</li>
        <li>Delivery times shown are usual times, not guarantees. Numbers are delivered to your portal as they are filled.</li>
        <li>Each delivered number shows a valid-until date. It is your responsibility to use a number before that date.</li>
        <li>Numbers we cannot fill are refunded to your wallet as set out in the <Link href="/refund-policy">refund policy</Link>.</li>
      </ul>

      <h2>5. Acceptable use</h2>
      <p>You must use numbers and account details only for lawful purposes and in line with the rules of the carriers you port them into. You must not resell portal access or share account details outside your business.</p>

      <h2>6. Liability</h2>
      <p>We supply numbers as delivered by our suppliers. To the extent the law allows, our liability for any order is limited to the amount you paid for it, and we are not liable for indirect losses such as lost profit or carrier promotions you did not receive.</p>

      <h2>7. Changes</h2>
      <p>We may update these terms. The date at the top of this page shows when they last changed. Continuing to use the portal after a change means you accept the new terms.</p>

      <h2>8. Contact</h2>
      <p>
        Questions about these terms: {email ? <a href={`mailto:${email}`}>{email}</a> : <Link href="/contact">contact us</Link>}.
      </p>
    </LegalPage>
  )
}
