import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AreaCodeMap, ExampleLine } from "@/components/site/area-code-map"
import { CarrierFields } from "@/components/site/carrier-fields"
import { ClosingCta } from "@/components/site/closing-cta"
import { FaqList } from "@/components/site/faq-list"
import { Container, Split } from "@/components/site/layout"
import { MoreLink } from "@/components/site/more-link"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers, logoUrl } from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"
import { Photo } from "@/components/site/info/photo"
import { StepNumber } from "@/components/patterns/step-number"

// Title and description come from the root layout; only the canonical URL is set here.
export const metadata: Metadata = { alternates: { canonical: "/" } }

const lineParts = [
  { title: "Phone number", body: "A working US number in the area code you ordered." },
  { title: "Account number and PIN", body: "The details the new carrier asks for at port-in." },
  { title: "Valid-until date", body: "The last day you can port the number." },
]

const reasons = [
  {
    title: "Numbers arrive as they're filled",
    body: "Each number shows up in your portal as soon as it's ready. You don't wait for the whole order.",
  },
  {
    title: "Unfilled numbers are refunded",
    body: "If we can't fill an area code, the cost of those numbers goes back to your wallet automatically.",
  },
  {
    title: "No minimum order",
    body: "Order one number or hundreds. Copy a whole column or export the order to Excel or CSV.",
  },
]

const steps = [
  { title: "Request access", body: "Send your business details and the carriers you need. We review every request." },
  { title: "Add funds", body: "Pay us directly, for example by bank transfer, and we add the amount to your wallet." },
  { title: "Order and port", body: "Choose the carrier, zip code, area code and quantity. Copy or export numbers as they arrive." },
]

export default async function HomePage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])
  const lookup = carriers.map((c) => ({ slug: c.slug, name: c.name, logoUrl: logoUrl(c.logo_path), priceCents: c.display_price_cents }))
  const validDays = carriers[0]?.validity_days ?? 5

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
        <Container className="pt-10 pb-16 md:pt-16 lg:pb-20">
          <Split className="gap-10 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-10">
            <VStack gap={6} className="motion-rise lg:col-span-6">
              <Heading level={1} className="heading-display max-w-measure-title">
                Port numbers in your area code
              </Heading>
              <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed md:text-xl">
                Every number comes with its account number and PIN, delivered to your dealer portal.
              </Text>
              <HStack gap={3} wrap="wrap">
                <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
                <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
              </HStack>
            </VStack>
            <Photo
              src="/images/hero-phones.jpg"
              alt="A dealer checks a stock list on a tablet in front of a wall of phones"
              sizes="(min-width: 1024px) 34rem, 100vw"
              isPriority
              className="motion-rise-late aspect-[16/10] lg:col-span-6 lg:aspect-auto lg:min-h-64"
            />
            <VStack className="motion-rise-late lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
              <AreaCodeMap carriers={lookup} />
            </VStack>
          </Split>
        </Container>
      </section>

      <Section id="carriers" title="Carriers and prices" intro="Standard price per number. Once you're approved, your own price shows in the portal.">
        <CarrierFields carriers={carriers} />
      </Section>

      <Section band>
        <Split className="lg:items-center">
          <Photo
            src="/images/hands-phone.jpg"
            alt="Hands holding a smartphone"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5]"
          />
          <VStack gap={10} className="lg:col-span-7">
            <VStack gap={4}>
              <SectionTitle>Included with every number</SectionTitle>
              <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
                One row with everything the new carrier asks for, ready to copy.
              </Text>
            </VStack>
            <ExampleLine validDays={validDays} />
            <dl className="grid gap-8 sm:grid-cols-3">
              {lineParts.map((part) => (
                <VStack key={part.title} gap={2}>
                  <dt>
                    <Text weight="semibold">{part.title}</Text>
                  </dt>
                  <dd>
                    <Text as="p" color="secondary" className="text-sm leading-relaxed">
                      {part.body}
                    </Text>
                  </dd>
                </VStack>
              ))}
            </dl>
          </VStack>
        </Split>
      </Section>

      <Section>
        <Split className="lg:items-center">
          <VStack gap={10} className="lg:col-span-6">
            <SectionTitle className="max-w-measure-title">Built for dealers who order in bulk</SectionTitle>
            <ul className="divide-y border-y">
              {reasons.map((reason) => (
                <li key={reason.title} className="py-6">
                  <VStack gap={2}>
                    <Heading level={3} className="heading-item">
                      {reason.title}
                    </Heading>
                    <Text as="p" color="secondary" className="max-w-measure-lead leading-relaxed">
                      {reason.body}
                    </Text>
                  </VStack>
                </li>
              ))}
            </ul>
          </VStack>
          <Photo
            src="/images/hero-store.jpg"
            alt="A dealer checking an order on a tablet while a customer holds a phone"
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="aspect-[4/3] lg:col-span-6 lg:aspect-[5/6]"
          />
        </Split>
      </Section>

      <Section band>
        <Split>
          <VStack gap={5} hAlign="start" className="lg:col-span-4 lg:self-start">
            <SectionTitle>Three steps to order</SectionTitle>
            <Text as="p" color="secondary" className="text-lg leading-relaxed">
              Get approved once, then order whenever you need numbers.
            </Text>
            <MoreLink href="/how-it-works">The full process</MoreLink>
          </VStack>
          <ol className="divide-y border-y lg:col-span-8">
            {steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[3rem_1fr] items-start gap-4 py-8 md:grid-cols-[4rem_1fr_1.4fr] md:gap-8">
                <StepNumber n={index + 1} />
                <Heading level={3} className="heading-item pt-1">
                  {step.title}
                </Heading>
                <Text as="p" color="secondary" className="col-start-2 leading-relaxed md:col-start-3">
                  {step.body}
                </Text>
              </li>
            ))}
          </ol>
        </Split>
      </Section>

      <Section>
        <Split className="gap-10">
          <VStack gap={5} hAlign="start" className="lg:col-span-4">
            <SectionTitle>Before you order</SectionTitle>
            <MoreLink href="/faq">All topics</MoreLink>
          </VStack>
          <VStack className="lg:col-span-8">
            <FaqList items={faqs.slice(0, 5)} />
          </VStack>
        </Split>
      </Section>

      <ClosingCta />
    </>
  )
}
