import type { Metadata } from "next"
import Link from "next/link"

import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } }

export default async function PrivacyPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Privacy policy" updated={LEGAL_UPDATED} lead="What we collect, why, and who can see it.">
      <h2>1. What we collect</h2>
      <ul>
        <li>From the website forms: your name, business name, email, phone or WhatsApp number, the carriers and quantities you mention, and your message.</li>
        <li>For dealer accounts: the details above, your sign-in email and a securely hashed password, your orders, and your wallet history.</li>
        <li>Basic technical data needed to run the site securely, such as your IP address when you submit a form, used to stop abuse.</li>
      </ul>

      <h2>2. How we use it</h2>
      <ul>
        <li>To answer your messages and review access requests.</li>
        <li>To run your dealer account: fill orders, keep your wallet balance, and send you emails about funds and completed orders.</li>
        <li>To keep the service secure and prevent misuse.</li>
      </ul>
      <p>We do not sell your information and we do not use it for advertising.</p>

      <h2>3. Account numbers and PINs</h2>
      <p>The account numbers and PINs of delivered lines are shown only inside your signed-in portal and to our staff who fill orders. They are never sent by email.</p>

      <h2>4. Who we share it with</h2>
      <p>Only the services we need to run Portflow USA: our hosting and database providers, our email provider, and the number suppliers who fill your orders (who receive the order details, not your personal contact details unless needed).</p>

      <h2>5. Cookies</h2>
      <p>We use only the cookies needed to keep you signed in to the portal. We do not use advertising or tracking cookies.</p>

      <h2>6. How long we keep it</h2>
      <p>We keep account, order and wallet records for as long as your account is open and afterwards for as long as we need them for accounting and legal reasons. Form messages from people who do not become dealers are deleted when no longer needed.</p>

      <h2>7. Your choices</h2>
      <p>You can ask us for a copy of your information, to correct it, or to delete it where we are not required to keep it.</p>

      <h2>8. Contact</h2>
      <p>
        Privacy questions: {email ? <a href={`mailto:${email}`}>{email}</a> : <Link href="/contact">contact us</Link>}.
      </p>
    </LegalPage>
  )
}
