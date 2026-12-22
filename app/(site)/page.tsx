import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AreaCodeMap } from "@/components/site/area-code-map"
import { CarrierFields } from "@/components/site/carrier-fields"
import { FaqList } from "@/components/site/faq-list"
import { MoreLink } from "@/components/site/more-link"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"

const reasons = [
  {
    title: "Numbers appear as they're filled",
    body: "No refreshing and no waiting for the whole order. Each line shows up in your portal the moment it's ready.",
  },
  {
    title: "Zip code and area code on every order",
    body: "Ask for the area code you need. If it isn't available, those numbers are refunded to your wallet automatically.",
  },
  {
    title: "Bulk without a ceiling",
    body: "Order one number or hundreds at once, then copy a whole column or export the order to Excel.",
  },
  {
    title: "Your own prices, one wallet",
    body: "Approved dealers order at their own price per carrier, paid from a prepaid wallet with a full history.",
  },
]

const steps = [
  { title: "Request access", body: "Send your business details and the carriers you need. We approve dealers one by one." },
  { title: "Add funds", body: "Pay us directly, for example by bank transfer, and we add it to your wallet." },
  { title: "Order and port", body: "Pick a carrier, zip code, area code and quantity. Copy or export the lines as they arrive." },
]

export default async function HomePage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: site.description,
    ...(contact.email && { email: contact.email }),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-16 md:px-8 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-20">
          <VStack gap={6} vAlign="center" className="lg:col-span-6 lg:pr-6">
            <Heading level={1} textWrap="balance" className="type-display text-[2.375rem] sm:text-[3rem] lg:text-[3rem] xl:text-[3.375rem]">
              Port numbers in the area code you choose
            </Heading>
            <Text as="p" type="large" color="secondary" className="max-w-[44ch] text-lg">
              Phone number, account number and PIN for every line, straight into your dealer portal.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
              <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
            </HStack>
          </VStack>
          <VStack className="lg:col-span-6">
            <AreaCodeMap />
          </VStack>
        </div>
      </section>

      <Section
        id="carriers"
        title="Carriers and prices"
        intro="Standard prices per number. Approved dealers order at their own price inside the portal."
      >
        <CarrierFields carriers={carriers} />
      </Section>

      <Section band>
        <div className="grid gap-10 lg:grid-cols-12">
          <SectionTitle className="lg:col-span-4">Built for dealers who order in bulk</SectionTitle>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {reasons.map((reason) => (
              <VStack key={reason.title} gap={2} className="border-t py-6">
                <dt>
                  <Text weight="semibold" className="text-lg">
                    {reason.title}
                  </Text>
                </dt>
                <dd>
                  <Text color="secondary">{reason.body}</Text>
                </dd>
              </VStack>
            ))}
          </dl>
        </div>
      </Section>

      <Section title="How it works">
        <ol className="grid gap-8 md:grid-cols-3 md:gap-0">
          {steps.map((step, index) => (
            <VStack as="li" key={step.title} gap={3} className="md:pr-8">
              <HStack gap={3} vAlign="center">
                <span className="num grid size-9 shrink-0 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                {index < steps.length - 1 && <span aria-hidden className="hidden h-px flex-1 bg-input md:block" />}
              </HStack>
              <Heading level={3} className="text-lg">
                {step.title}
              </Heading>
              <Text as="p" color="secondary" className="max-w-[34ch]">
                {step.body}
              </Text>
            </VStack>
          ))}
        </ol>
        <MoreLink href="/how-it-works" className="mt-8">
          The full process
        </MoreLink>
      </Section>

      <Section title="Common questions" band>
        <FaqList items={faqs.slice(0, 5)} />
        <MoreLink href="/faq" className="mt-6">
          All questions
        </MoreLink>
      </Section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-8">
          <VStack gap={2}>
            <Heading level={2} color="inherit" className="type-title text-[1.75rem]">
              Start ordering port numbers
            </Heading>
            <Text as="p" color="inherit" className="opacity-90">
              Request access today. We review every dealer personally.
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button href="/request-access" variant="secondary" size="lg" label="Become a dealer" />
            <WhatsAppButton number={contact.whatsapp} variant="secondary" size="lg" />
          </HStack>
        </div>
      </section>
    </>
  )
}
