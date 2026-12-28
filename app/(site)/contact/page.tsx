import type { Metadata } from "next"
import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ClosingCta } from "@/components/site/closing-cta"
import { ContactForm } from "@/components/site/contact-form"
import { Container, Split } from "@/components/site/layout"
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
    <Container data-hero-item className="pt-12 pb-20 md:pt-20 md:pb-28">
    <Split>
      <VStack gap={10} className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
        <VStack gap={5}>
          <Heading level={1} textWrap="balance" className="heading-page">
            Contact us
          </Heading>
          <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
            Ask about carriers, prices or bulk orders. Send a message below or chat with us on WhatsApp.
          </Text>
        </VStack>

        <VStack as="dl" className="border-t">
          {contact.whatsapp && (
            <ChannelRow title="WhatsApp">
              <Text as="p" type="supporting">
                Ask about availability or send us a payment reference.
              </Text>
              <WhatsAppButton number={contact.whatsapp} message="Hi, I have a question about port numbers." />
            </ChannelRow>
          )}
          {contact.email && (
            <ChannelRow title="Email">
              <Link href={`mailto:${contact.email}`} weight="medium" className="break-all">
                {contact.email}
              </Link>
            </ChannelRow>
          )}
          <ChannelRow title="Ordering">
            <Text as="p" type="supporting">
              Orders are placed in the dealer portal.{" "}
              <Link href="/request-access" type="inherit" weight="medium">
                Become a dealer
              </Link>{" "}
              or{" "}
              <Link href="/login" type="inherit" weight="medium">
                sign in
              </Link>
              .
            </Text>
          </ChannelRow>
        </VStack>
      </VStack>

      <VStack className="lg:col-span-7">
        <ContactForm carriers={carriers.map((c) => c.name)} />
      </VStack>
    </Split>
    </Container>
    <ClosingCta />
    </>
  )
}

/** One direct channel: a quiet label on the left, what to do on the right; stacks on small screens. */
function ChannelRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <VStack gap={2} className="border-b py-6 sm:grid sm:grid-cols-[7rem_1fr] sm:gap-6">
      <dt>
        <Text weight="semibold">{title}</Text>
      </dt>
      <VStack as="dd" gap={3} hAlign="start">
        {children}
      </VStack>
    </VStack>
  )
}
