import Image from "next/image"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AreaCodeMap, ExampleLine } from "@/components/site/area-code-map"
import { CarrierFields } from "@/components/site/carrier-fields"
import { ClosingCta } from "@/components/site/closing-cta"
import { FaqList } from "@/components/site/faq-list"
import { MoreLink } from "@/components/site/more-link"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers, logoUrl } from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"
import { Photo } from "@/components/site/info/photo"
import { StepNumber } from "@/components/patterns/step-number"

const lineParts = [
  { title: "Phone number", body: "A working US number in the area code you asked for." },
  { title: "Account number and PIN", body: "What the new carrier asks for at port-in, on the same line." },
  { title: "Valid-until date", body: "The last day you can port it, so nothing expires unseen." },
]

const reasons = [
  {
    title: "Lines appear as they're filled",
    body: "No refreshing and no waiting for the whole order. Each line shows up in your portal the moment it's ready.",
  },
  {
    title: "Unavailable codes are refunded",
    body: "If an area code can't be filled, the money for those numbers goes straight back to your wallet.",
  },
  {
    title: "One number or hundreds",
    body: "Order in bulk, then copy a whole column or export the order to Excel or CSV.",
  },
]

const steps = [
  { title: "Request access", body: "Send your business details and the carriers you need. We review every dealer." },
  { title: "Add funds", body: "Pay us directly, for example by bank transfer, and we add it to your wallet." },
  { title: "Order and port", body: "Pick a carrier, zip code, area code and quantity. Copy or export lines as they arrive." },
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

      <section className="relative isolate overflow-hidden border-b">
        {/* Background photo under a strong paper wash: texture for the first screen, never competing with the text. */}
        <Image
          src="/images/hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-right opacity-90 dark:opacity-60"
        />
        <span aria-hidden className="absolute inset-0 -z-10 bg-background/70 dark:bg-background/85" />
        <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-16 md:px-8 md:pt-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-20">
          <VStack gap={6} className="motion-rise lg:col-span-6">
            <Heading level={1} textWrap="balance" className="type-display max-w-[15ch] text-[2.75rem] sm:text-[3.5rem] xl:text-[4rem]">
              Port numbers in your area code
            </Heading>
            <Text as="p" color="secondary" className="max-w-[40ch] text-lg leading-relaxed md:text-xl">
              Phone number, account number and PIN for every line, delivered straight to your dealer portal.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
              <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
            </HStack>
          </VStack>
          <div className="motion-rise-late lg:col-span-6">
            <AreaCodeMap carriers={lookup} />
          </div>
        </div>
      </section>

      <Section id="carriers" title="Carriers and prices" intro="Standard prices per number. Approved dealers see their own price for each carrier in the portal.">
        <CarrierFields carriers={carriers} />
      </Section>

      <Section band>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Photo
            src="/images/hands-phone.jpg"
            alt="Hands holding a smartphone"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5]"
          />
          <VStack gap={10} className="lg:col-span-7">
            <VStack gap={4}>
              <SectionTitle>Every line arrives ready to port</SectionTitle>
              <Text as="p" color="secondary" className="max-w-[52ch] text-lg leading-relaxed">
                Each number comes with everything the new carrier asks for, in one row you can copy.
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
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <VStack gap={10} className="lg:col-span-6">
            <SectionTitle className="max-w-[18ch]">Built for dealers who order in bulk</SectionTitle>
            <ul className="divide-y border-y">
              {reasons.map((reason) => (
                <li key={reason.title} className="py-6">
                  <VStack gap={2}>
                    <Heading level={3} className="heading-item">
                      {reason.title}
                    </Heading>
                    <Text as="p" color="secondary" className="max-w-[48ch] leading-relaxed">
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
        </div>
      </Section>

      <Section band>
        <div className="grid gap-12 lg:grid-cols-12">
          <VStack gap={5} className="lg:col-span-4 lg:self-start">
            <SectionTitle>How it works</SectionTitle>
            <Text as="p" color="secondary" className="text-lg leading-relaxed">
              Approval comes first. After that you order whenever you need numbers.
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
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-12">
          <VStack gap={5} className="lg:col-span-4">
            <SectionTitle>Common questions</SectionTitle>
            <MoreLink href="/faq">All questions</MoreLink>
          </VStack>
          <div className="lg:col-span-8">
            <FaqList items={faqs.slice(0, 5)} />
          </div>
        </div>
      </Section>

      <ClosingCta />
    </>
  )
}
