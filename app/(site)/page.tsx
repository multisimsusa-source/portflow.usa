import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AreaCodeMap } from "@/components/site/area-code-map"
import { CarrierCards } from "@/components/site/carrier-cards"
import { ClosingCta } from "@/components/site/closing-cta"
import { FaqList } from "@/components/site/faq-list"
import { Container } from "@/components/site/layout"
import { MoreLink } from "@/components/site/more-link"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import {
  getContactDetails,
  getPublicCarriers,
  logoUrl,
} from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"
import { Glyph, type GlyphName } from "@/components/patterns/glyph"
import { StepNumber } from "@/components/patterns/step-number"

// Title and description come from the root layout; only the canonical URL is set here.
export const metadata: Metadata = { alternates: { canonical: "/" } }

const checks = (validDays: number) => [
  "Zip code and area code you choose",
  `Valid for ${validDays} days`,
  "Account number and PIN included",
]

const strengths = [
  {
    icon: "zap",
    title: "Numbers arrive as they're filled",
    body: "Each number shows up in your portal as soon as it's ready. You don't wait for the whole order.",
  },
  {
    icon: "refund",
    title: "Unfilled numbers are refunded",
    body: "If we can't fill an area code, the cost of those numbers goes back to your wallet automatically.",
  },
  {
    icon: "layers",
    title: "No minimum order",
    body: "Order one number or hundreds. Copy a whole column or export the order to Excel or CSV.",
  },
] as const

const steps = [
  {
    title: "Request access",
    body: "Send your business details and the carriers you need. We review every request.",
  },
  {
    title: "Add funds",
    body: "Pay us directly, for example by bank transfer, and we add the amount to your wallet.",
  },
  {
    title: "Order and port",
    body: "Choose the carrier, zip code, area code and quantity. Copy or export numbers as they arrive.",
  },
]

const included = [
  { icon: "lock", title: "Private dealer portal" },
  { icon: "tag", title: "Your own price per carrier" },
  { icon: "export", title: "Excel and CSV export" },
  { icon: "whatsapp", title: "Support on WhatsApp" },
] as const

export default async function HomePage() {
  const [carriers, contact] = await Promise.all([
    getPublicCarriers(),
    getContactDetails(),
  ])
  const lookup = carriers.map((c) => ({
    slug: c.slug,
    name: c.name,
    logoUrl: logoUrl(c.logo_path),
    priceCents: c.display_price_cents,
  }))
  const validDays = carriers[0]?.validity_days ?? 5
  // Product facts only, read from the catalog; no delivery or volume claims.
  const facts = [
    ...(carriers.length
      ? [
          {
            value: String(carriers.length),
            label: carriers.length === 1 ? "Carrier" : "Carriers",
          },
        ]
      : []),
    { value: String(validDays), label: "Days to port" },
    { value: "1", label: "Minimum order" },
  ]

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
      <noscript>
        <style>
          {
            ".landing-motion [data-hero-title], .landing-motion [data-hero-item] { visibility: visible !important; }"
          }
        </style>
      </noscript>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="border-b">
        <Container className="pt-14 pb-16 md:pt-20 md:pb-24">
          <VStack
            gap={6}
            hAlign="center"
            className="mx-auto max-w-5xl text-center"
          >
            {/* One line from 1024px; it wraps, balanced, only where the screen is too narrow. */}
            <div data-hero-title>
              <Heading
                level={1}
                textWrap="balance"
                className="heading-display lg:whitespace-nowrap"
              >
                Port numbers in your area code
              </Heading>
            </div>
            <div data-hero-item>
              <Text
                as="p"
                color="secondary"
                className="max-w-measure-lead text-lg leading-relaxed md:text-xl"
              >
                Every number comes with its account number and PIN, delivered to
                your dealer portal.
              </Text>
            </div>
            <div data-hero-item className="mt-2">
              <HStack gap={3} wrap="wrap" justify="center">
                <Button
                  href="/request-access"
                  variant="primary"
                  size="lg"
                  label="Become a dealer"
                />
                <WhatsAppButton
                  number={contact.whatsapp}
                  size="lg"
                  message="Hi, I'd like to order port numbers."
                />
              </HStack>
            </div>
          </VStack>
          <dl
            data-hero-item
            className={cn(
              "mx-auto mt-14 grid divide-x border-y md:mt-16",
              facts.length === 3 ? "max-w-3xl grid-cols-3" : "max-w-xl grid-cols-2"
            )}
          >
            {facts.map((fact) => (
              <VStack
                key={fact.label}
                gap={1}
                hAlign="center"
                className="px-2 py-5 text-center md:py-6"
              >
                <dd data-count={fact.value} className="order-first">
                  <Text
                    weight="semibold"
                    className="num text-2xl tracking-tight md:text-4xl"
                  >
                    {fact.value}
                  </Text>
                </dd>
                <dt>
                  <Text color="secondary" className="text-xs md:text-sm">
                    {fact.label}
                  </Text>
                </dt>
              </VStack>
            ))}
          </dl>
        </Container>
      </section>

      <Section id="carriers" reveal={false}>
        <VStack
          data-reveal
          gap={5}
          hAlign="center"
          className="mb-10 text-center md:mb-12"
        >
          <SectionTitle>Carriers and prices</SectionTitle>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {checks(validDays).map((item) => (
              <li key={item}>
                <HStack as="span" gap={2} vAlign="center">
                  <Glyph name="check" size="sm" className="text-primary" />
                  <Text color="secondary" className="text-sm">
                    {item}
                  </Text>
                </HStack>
              </li>
            ))}
          </ul>
        </VStack>
        <CarrierCards carriers={carriers} />
        <HStack justify="center" className="mt-8">
          <Text as="p" color="secondary" className="text-center text-sm">
            Standard price per number. Once you&apos;re approved, your own price
            shows in the portal.
          </Text>
        </HStack>
      </Section>

      <Section band reveal={false}>
        <VStack
          data-reveal
          gap={4}
          hAlign="center"
          className="mb-10 text-center md:mb-12"
        >
          <SectionTitle>Carriers by area code</SectionTitle>
          <Text
            as="p"
            color="secondary"
            className="max-w-measure-lead text-lg leading-relaxed"
          >
            Type an area code to see its state and the carriers that deliver
            there.
          </Text>
        </VStack>
        <VStack data-reveal className="mx-auto w-full max-w-2xl">
          <AreaCodeMap carriers={lookup} />
        </VStack>
      </Section>

      <Section reveal={false}>
        <VStack
          data-reveal
          gap={4}
          hAlign="center"
          className="mb-10 text-center md:mb-14"
        >
          <SectionTitle>Built for dealers who order in bulk</SectionTitle>
        </VStack>
        <ul data-stagger className="grid gap-4 md:grid-cols-3 md:gap-5">
          {strengths.map((item) => (
            <li key={item.title}>
              <Card padding={0} className="h-full">
                <VStack gap={4} className="p-6 md:p-7">
                  <IconTile name={item.icon} />
                  <Heading level={3} className="heading-item">
                    {item.title}
                  </Heading>
                  <Text as="p" color="secondary" className="leading-relaxed">
                    {item.body}
                  </Text>
                </VStack>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section band reveal={false}>
        <VStack
          data-reveal
          gap={4}
          hAlign="center"
          className="mb-12 text-center md:mb-16"
        >
          <SectionTitle>Three steps to order</SectionTitle>
          <Text
            as="p"
            color="secondary"
            className="max-w-measure-lead text-lg leading-relaxed"
          >
            Get approved once, then order whenever you need numbers.
          </Text>
        </VStack>
        {/* On wide screens a hairline rail joins the three step tiles; it draws as they scroll in. */}
        <div className="relative">
          <div
            data-rail
            aria-hidden
            className="absolute inset-x-1/6 top-6 hidden border-t md:block"
          />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step, index) => (
              <li key={step.title} className="relative">
                <VStack gap={4} hAlign="center" className="text-center">
                  <StepNumber n={index + 1} size="lg" isAnimated />
                  <Heading level={3} className="heading-item">
                    {step.title}
                  </Heading>
                  <Text
                    as="p"
                    color="secondary"
                    className="max-w-xs leading-relaxed"
                  >
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </ol>
        </div>
        <HStack justify="center" className="mt-10">
          <MoreLink href="/how-it-works">The full process</MoreLink>
        </HStack>
      </Section>

      <Section reveal={false}>
        <VStack
          data-reveal
          gap={4}
          hAlign="center"
          className="mb-10 text-center md:mb-12"
        >
          <SectionTitle>Included with every dealer account</SectionTitle>
        </VStack>
        <ul
          data-stagger
          className="mx-auto grid max-w-4xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4"
        >
          {included.map((item) => (
            <li key={item.title}>
              <VStack gap={3} hAlign="center" className="text-center">
                <IconTile name={item.icon} />
                <Text weight="semibold" className="text-sm md:text-base">
                  {item.title}
                </Text>
              </VStack>
            </li>
          ))}
        </ul>
      </Section>

      <Section band reveal={false} className="mb-20 md:mb-28">
        <VStack
          data-reveal
          gap={4}
          hAlign="center"
          className="mb-10 text-center md:mb-12"
        >
          <SectionTitle>Before you order</SectionTitle>
          <Text
            as="p"
            color="secondary"
            className="max-w-measure-lead text-lg leading-relaxed"
          >
            Port numbers, delivery and refunds in short. The FAQ covers the
            rest.
          </Text>
        </VStack>
        <VStack data-reveal className="mx-auto max-w-3xl">
          <FaqList items={faqs.slice(0, 5)} />
        </VStack>
        <HStack justify="center" className="mt-8">
          <MoreLink href="/faq">All topics</MoreLink>
        </HStack>
      </Section>

      <ClosingCta />

      <section aria-labelledby="help-title" className="pb-20 md:pb-28">
        <Container>
          <VStack data-reveal gap={4} hAlign="center" className="text-center">
            <SectionTitle id="help-title">Help with an order</SectionTitle>
            <Text
              as="p"
              color="secondary"
              className="max-w-measure-lead leading-relaxed"
            >
              Questions about carriers, prices or an order in progress. We reply
              by email or WhatsApp.
            </Text>
            <Button
              href="/contact"
              variant="secondary"
              size="lg"
              label="Contact us"
              className="mt-2"
            />
          </VStack>
        </Container>
      </section>
    </>
  )
}

/** A feature icon on the navy tile with the logo's cut, the same shape as the step numbers. */
function IconTile({ name }: { name: GlyphName }) {
  return (
    <span
      aria-hidden
      className="surface-navy step-tile cut-sm grid size-11 shrink-0 place-items-center rounded-sm md:size-12"
    >
      <Glyph name={name} size="md" />
    </span>
  )
}
