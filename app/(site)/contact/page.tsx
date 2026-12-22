import type { Metadata } from "next"
import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { MailIcon } from "lucide-react"

import { ContactForm } from "@/components/site/contact-form"
import { PageIntro } from "@/components/site/page-intro"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about port numbers, carriers, prices or bulk orders. Send a message or chat with us on WhatsApp.",
  alternates: { canonical: "/contact" },
}

export default async function ContactPage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])

  return (
    <>
      <PageIntro
        title="Contact us"
        lead="Questions about carriers, prices or a bulk order? Send a message, or chat with us on WhatsApp for the fastest answer."
      />
      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm carriers={carriers.map((c) => c.name)} />
        </div>
        <VStack as="aside" gap={10} className="lg:col-span-4 lg:col-start-9">
          <VStack gap={3} hAlign="start">
            <AsideTitle>Chat with us</AsideTitle>
            <Text as="p" type="supporting">
              Ask about availability or send us a payment reference.
            </Text>
            <WhatsAppButton number={contact.whatsapp} message="Hi, I have a question about port numbers." />
          </VStack>
          {contact.email && (
            <VStack gap={3} hAlign="start">
              <AsideTitle>Email</AsideTitle>
              <Link href={`mailto:${contact.email}`} weight="medium" size="sm">
                <span className="inline-flex items-center gap-2">
                  <MailIcon className="size-4" aria-hidden />
                  {contact.email}
                </span>
              </Link>
            </VStack>
          )}
          <VStack gap={3} className="border-t pt-8">
            <AsideTitle>Want to order?</AsideTitle>
            <Text as="p" type="supporting">
              Orders are placed in the dealer portal. <Link href="/request-access" type="inherit">Request dealer access</Link> or{" "}
              <Link href="/login" type="inherit">sign in</Link>.
            </Text>
          </VStack>
        </VStack>
      </section>
    </>
  )
}

function AsideTitle({ children }: { children: string }) {
  return (
    <Heading level={2} className="type-title text-xl">
      {children}
    </Heading>
  )
}
