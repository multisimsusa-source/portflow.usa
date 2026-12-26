import type { Metadata } from "next"

import { LEGAL_UPDATED, LegalContact, LegalHeading, LegalList, LegalPage, LegalText } from "@/components/site/legal-page"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy" } }

export default async function PrivacyPage() {
  const { email } = await getContactDetails()
  return (
    <LegalPage title="Privacy policy" updated={LEGAL_UPDATED} lead="The data we collect, why we hold it and who can see it.">
      <LegalHeading>1. Data we collect</LegalHeading>
      <LegalList
        items={[
          "From the website forms: your name, business name, email, phone or WhatsApp number, the carriers and quantities you mention, and your message.",
          "For dealer accounts: the details above, your sign-in email and a securely hashed password, your orders, and your wallet history.",
          "Basic technical data needed to run the site securely, such as your IP address when you submit a form, used to stop abuse.",
        ]}
      />

      <LegalHeading>2. How we use it</LegalHeading>
      <LegalList
        items={[
          "To answer your messages and review access requests.",
          "To run your dealer account: fill orders, keep your wallet balance, and send you emails about funds and completed orders.",
          "To keep the service secure and prevent misuse.",
        ]}
      />
      <LegalText>We do not sell your information and we do not use it for advertising.</LegalText>

      <LegalHeading>3. Account numbers and PINs</LegalHeading>
      <LegalText>The account numbers and PINs of delivered lines are shown only inside your signed-in portal and to our staff who fill orders. They are never sent by email.</LegalText>

      <LegalHeading>4. Who we share it with</LegalHeading>
      <LegalText>Only the services we need to run PortFlow USA: our hosting and database providers, our email provider, and the number suppliers who fill your orders (who receive the order details, not your personal contact details unless needed).</LegalText>

      <LegalHeading>5. Cookies</LegalHeading>
      <LegalText>We use only the cookies needed to keep you signed in to the portal. We do not use advertising or tracking cookies.</LegalText>

      <LegalHeading>6. How long we keep it</LegalHeading>
      <LegalText>We keep account, order and wallet records for as long as your account is open and afterwards for as long as we need them for accounting and legal reasons. Form messages from people who do not become dealers are deleted when no longer needed.</LegalText>

      <LegalHeading>7. Your choices</LegalHeading>
      <LegalText>You can ask us for a copy of your information, to correct it, or to delete it where we are not required to keep it.</LegalText>

      <LegalHeading>8. Contact</LegalHeading>
      <LegalContact lead="Privacy enquiries" email={email} />
    </LegalPage>
  )
}
