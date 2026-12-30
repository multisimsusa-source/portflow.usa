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
      <div className="site-aurora -mt-19 pt-19">
        <Container className="pt-14 pb-24 md:pt-16 md:pb-36">
          <div data-hero-title>
            <Heading level={1} className="info-giant info-giant-contact">
              Contact us
            </Heading>
          </div>
          {/* The form comes up over the foot of the title. */}
          <Split data-hero-item className="relative mt-10 gap-14 lg:mt-6">
            <VStack gap={10} className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start lg:pt-14">
              <Text as="p" className="max-w-measure-lead text-xl leading-snug font-medium md:text-2xl md:leading-snug">
                Ask about carriers, prices or bulk orders. Send a message below or chat with us on WhatsApp.
              </Text>

              <VStack as="dl">
                {contact.whatsapp && (
                  <ChannelRow title="WhatsApp">
                    <Text as="p" color="secondary">
                      Ask about availability or send us a payment reference.
                    </Text>
                    <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I have a question about port numbers." />
                  </ChannelRow>
                )}
                {contact.email && (
                  <ChannelRow title="Email">
                    <Link href={`mailto:${contact.email}`} className="info-mail break-all">
                      {contact.email}
                    </Link>
                  </ChannelRow>
                )}
                <ChannelRow title="Ordering">
                  <Text as="p" color="secondary">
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
      </div>
      <ClosingCta />
    </>
  )
}

/** One direct channel: its name over what to do; a light runs along its top edge on hover. */
function ChannelRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <VStack gap={3} className="info-channel py-7">
      <dt>
        <Text weight="bold" className="text-lg">
          {title}
        </Text>
      </dt>
      <VStack as="dd" gap={4} hAlign="start">
        {children}
      </VStack>
    </VStack>
  )
}
