import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs"
import { ClickableCard } from "@astryxdesign/core/ClickableCard"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { StepNumber } from "@/components/patterns/step-number"
import { ClosingCta } from "@/components/site/closing-cta"
import { ExampleLine } from "@/components/site/carrier/example-line"
import { PriceCard } from "@/components/site/carrier/price-card"
import { FaqList } from "@/components/site/faq-list"
import { MoreLink } from "@/components/site/more-link"
import { SectionTitle } from "@/components/site/section"
import { getContactDetails, getPublicCarrier, getPublicCarriers, logoUrl } from "@/lib/data/public"
import { money, plural } from "@/lib/format"
import { site } from "@/lib/site"

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPublicCarriers()).map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const carrier = await getPublicCarrier((await params).slug)
  if (!carrier) return {}
  return {
    title: `${carrier.name} port numbers`,
    description: `${carrier.name} port numbers from ${money(carrier.display_price_cents)} each, valid for ${plural(carrier.validity_days, "day")}. Choose the zip code and area code. Phone number, account number and PIN for every line.`,
    alternates: { canonical: `/carriers/${carrier.slug}` },
  }
}

export default async function CarrierPage({ params }: Props) {
  const { slug } = await params
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])
  const index = carriers.findIndex((c) => c.slug === slug)
  const carrier = carriers[index]
  if (!carrier) notFound()

  const others = carriers.filter((c) => c.slug !== slug)
  const days = plural(carrier.validity_days, "day")

  const portSteps = [
    {
      title: "Order in the portal",
      body: `Choose ${carrier.name}, the zip code, the area code and how many numbers you need. The total comes from your wallet.`,
    },
    {
      title: "Copy the line",
      body: "Each number appears as soon as it is filled, with its account number and PIN. Copy one line, a column or the whole order, or export it.",
    },
    {
      title: "Enter it at the new carrier",
      body: "When the customer brings a number, enter the phone number, account number and PIN exactly as delivered.",
    },
    {
      title: "Port before the valid-until date",
      body: `Each line is valid for ${days} from delivery. Start the port inside that window.`,
    },
  ]

  const questions = [
    {
      q: `How much does a ${carrier.name} port number cost?`,
      a: `The standard price is ${money(carrier.display_price_cents)} per number. Approved dealers see their own price for each carrier in the portal before they order.`,
    },
    {
      q: `How long is a ${carrier.name} port number valid?`,
      a: `${days} from delivery. Each delivered line shows its valid-until date, the last day the number can be ported.`,
    },
    {
      q: `Can I choose the area code for ${carrier.name} numbers?`,
      a: "Yes. Every order has a zip code and an area code. If that area code isn't available, the numbers that can't be filled are refunded to your wallet automatically, and you can order again with another one.",
    },
    {
      q: `How fast do ${carrier.name} numbers arrive?`,
      a: `Usual delivery time: ${carrier.delivery_time}. Numbers appear in your portal as they are filled, so you can start porting before the whole order is done.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${carrier.name} port number`,
    description: `A ${carrier.name} port number with account number and PIN, valid for ${days}.`,
    brand: { "@type": "Organization", name: site.name },
    offers: {
      "@type": "Offer",
      price: (carrier.display_price_cents / 100).toFixed(2),
      priceCurrency: "USD",
      url: `${site.url}/carriers/${carrier.slug}`,
      seller: { "@type": "Organization", name: site.name },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="mx-auto max-w-6xl px-5 pt-8 pb-20 md:px-8 md:pt-10 md:pb-28">
        <Breadcrumbs variant="supporting">
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem href="/#carriers">Carriers</BreadcrumbItem>
          <BreadcrumbItem isCurrent>{carrier.name}</BreadcrumbItem>
        </Breadcrumbs>

        <div className="motion-rise mt-10 grid grid-cols-1 gap-12 md:mt-14 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-0">
          <VStack gap={6} className="lg:col-span-7">
            <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={logoUrl(carrier.logo_path)} index={index} size="lg" />
            <Heading level={1} textWrap="balance" className="heading-page max-w-[16ch]">
              {carrier.name} port numbers
            </Heading>
            <Text as="p" color="secondary" className="max-w-[46ch] text-lg leading-relaxed md:text-xl">
              A working {carrier.name} number with its account number and PIN, in the zip code and area code you choose.
            </Text>
            <HStack as="dl" gap={8} wrap="wrap" className="pt-2">
              <Fact label="Line type">{carrier.line_type}</Fact>
              <Fact label="Valid for">
                <Text className="num">{days}</Text>
              </Fact>
              <Fact label="Usual delivery">{carrier.delivery_time}</Fact>
            </HStack>
          </VStack>

          <aside aria-label="Price and estimate" className="lg:sticky lg:top-24 lg:col-span-5 lg:row-span-2 lg:self-start">
            <PriceCard
              carrierName={carrier.name}
              priceCents={carrier.display_price_cents}
              whatsapp={contact.whatsapp}
            />
          </aside>

          <VStack gap={0} className="lg:col-span-7">
            <section aria-labelledby="receive-title" className="pt-8 lg:pt-24">
              <VStack gap={4} className="mb-8">
                <SectionTitle id="receive-title">
                  What you receive
                </SectionTitle>
                <Text as="p" color="secondary" className="max-w-[56ch] text-lg leading-relaxed">
                  Every number arrives in your portal as one line like this, ready to copy into the new carrier.
                </Text>
              </VStack>
              <ExampleLine carrierName={carrier.name} validityDays={carrier.validity_days} />
            </section>

            <section aria-labelledby="port-title" className="pt-20 md:pt-28">
              <SectionTitle id="port-title" className="mb-8">
                {/* A non-breaking hyphen keeps names like T-Mobile on one line. */}
                How to port a {carrier.name.replace(/-/g, "\u2011")} number
              </SectionTitle>
              <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {portSteps.map((step, i) => (
                  <li key={step.title}>
                    <VStack gap={3}>
                      <StepNumber n={i + 1} />
                      <Heading level={3} className="heading-item">
                        {step.title}
                      </Heading>
                      <Text as="p" color="secondary" className="leading-relaxed">
                        {step.body}
                      </Text>
                    </VStack>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="questions-title" className="pt-20 md:pt-28">
              <SectionTitle id="questions-title" className="mb-8">
                {carrier.name} questions
              </SectionTitle>
              <FaqList items={questions} />
              <MoreLink href="/faq" className="mt-6">
                All questions
              </MoreLink>
            </section>
          </VStack>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="others-title" data-band className="border-t bg-canvas py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <Heading level={2} id="others-title" className="heading-block mb-8">
              Other carriers
            </Heading>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <ClickableCard label={`${other.name} port numbers`} href={`/carriers/${other.slug}`} padding={4}>
                    <HStack gap={3} vAlign="center">
                      <CarrierMark
                        name={other.name}
                        slug={other.slug}
                        logoUrl={logoUrl(other.logo_path)}
                        index={carriers.indexOf(other)}
                        size="md"
                      />
                      <Text weight="semibold" className="min-w-0 flex-1 truncate">
                        {other.name}
                      </Text>
                      <Text className="num">{money(other.display_price_cents)}</Text>
                    </HStack>
                  </ClickableCard>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ClosingCta
        title={`Order ${carrier.name} numbers in the portal`}
        body="Request access today. We review every dealer and reply by email."
      />
    </>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <VStack gap={1}>
      <dt>
        <Text type="supporting">{label}</Text>
      </dt>
      <dd>
        <Text weight="semibold">{children}</Text>
      </dd>
    </VStack>
  )
}
