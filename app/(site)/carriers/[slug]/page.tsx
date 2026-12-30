import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierMark } from "@/components/patterns/carrier-mark"
import { ClosingCta } from "@/components/site/closing-cta"
import { ExampleLine } from "@/components/site/carrier/example-line"
import { PriceCard } from "@/components/site/carrier/price-card"
import { FaqList } from "@/components/site/faq-list"
import { Container } from "@/components/site/layout"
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
  // A non-breaking hyphen keeps "T-Mobile" whole at any size.
  const name = carrier.name.replace(/-/g, "\u2011")
  const days = plural(carrier.validity_days, "day")

  const portSteps = [
    {
      title: "Order in the portal",
      body: `Choose ${carrier.name}, the zip code, the area code and how many numbers you need. The total comes from your wallet.`,
    },
    {
      title: "Copy the line",
      body: "Each number appears as soon as it's filled, with its account number and PIN. Copy a line, a column or the whole order, or export it.",
    },
    {
      title: "Enter it at the new carrier",
      body: "Enter the phone number, account number and PIN exactly as delivered.",
    },
    {
      title: "Port before the valid-until date",
      body: `Each line is valid for ${days} from delivery.`,
    },
  ]

  const questions = [
    {
      q: "Price",
      a: `The standard price is ${money(carrier.display_price_cents)} per number. Approved dealers see their own price for each carrier in the portal before they order.`,
    },
    {
      q: "Validity",
      a: `${days} from delivery. Each delivered line shows its valid-until date, the last day it can be ported.`,
    },
    {
      q: "Area code",
      a: "Every order includes a zip code and area code. If that area code isn't available, the unfilled numbers are refunded to your wallet automatically and you can order again with a different one.",
    },
    {
      q: "Delivery time",
      a: `Usual delivery time: ${carrier.delivery_time}. Numbers appear in your portal as they're filled, so you can start porting before the whole order is done.`,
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

      <div data-carrier={carrier.slug} className="overflow-x-clip">
        <Container className="in-cp-stage">
          <div aria-hidden className="in-cp-ground surface-carrier relative" />

          <div className="in-cp-crumbs in-cp-ink">
            <Breadcrumbs variant="supporting">
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/#carriers">Carriers</BreadcrumbItem>
              <BreadcrumbItem isCurrent>{carrier.name}</BreadcrumbItem>
            </Breadcrumbs>
          </div>

          <div className="in-cp-head in-cp-ink pt-6 md:pt-8" style={nameSize(name)}>
            <div className="relative">
              <div data-hero-item aria-hidden className="in-cp-name-box absolute inset-0 z-0">
                {[4, 3, 2, 1].map((n) => (
                  <span key={n} className="in-cp-echo in-cp-name" style={{ "--n": n } as React.CSSProperties}>
                    {name}
                  </span>
                ))}
              </div>
              <div data-hero-title className="relative z-10">
                <Heading level={1}>
                  <span className="in-mask in-cp-name">
                    <span data-line>{name}</span>
                  </span>{" "}
                  <span className="in-mask heading-section pt-2 md:pt-4">
                    <span data-line>port numbers</span>
                  </span>
                </Heading>
              </div>
            </div>
          </div>

          <VStack gap={8} data-hero-item className="in-cp-intro in-cp-ink pt-5 pb-14 md:pt-7 lg:pb-10">
            <Text as="p" className="max-w-measure-lead text-lg leading-relaxed md:text-2xl md:leading-relaxed">
              A working {carrier.name} number with its account number and PIN, in the zip code and area code you choose.
            </Text>
            <dl className="in-cp-facts grid sm:grid-cols-3 sm:gap-6">
              <Fact label="Line type">{carrier.line_type}</Fact>
              <Fact label="Valid for">{days}</Fact>
              <Fact label="Usual delivery">{carrier.delivery_time}</Fact>
            </dl>
          </VStack>

          <aside data-hero-item aria-label="Price and estimate" className="in-cp-aside lg:sticky lg:top-24 lg:self-start">
            {/* The card reads ?area= in the browser, so the page itself stays static. */}
            <Suspense fallback={null}>
              <PriceCard
                carrierSlug={carrier.slug}
                carrierName={carrier.name}
                priceCents={carrier.display_price_cents}
                whatsapp={contact.whatsapp}
                mark={<CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={logoUrl(carrier.logo_path)} index={index} size="lg" className="border-0" />}
              />
            </Suspense>
          </aside>

          <div className="in-cp-body">
            <section aria-labelledby="receive-title" className="pt-20 lg:pt-44">
              <VStack gap={4} className="mb-10">
                <SectionTitle id="receive-title">What you receive</SectionTitle>
                <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
                  Each number arrives in your portal as one line like this.
                </Text>
              </VStack>
              <ExampleLine carrierName={carrier.name} validityDays={carrier.validity_days} />
            </section>

            <section aria-labelledby="port-title" className="pt-28 md:pt-44">
              <SectionTitle id="port-title" className="in-title-lg mb-12 md:mb-16">
                {/* A non-breaking hyphen keeps names like T-Mobile on one line. */}
                How to port a <span className="text-carrier">{name}</span> number
              </SectionTitle>
              <ol>
                {portSteps.map((step, i) => (
                  <li key={step.title} className="in-cp-stair" style={{ "--i": i } as React.CSSProperties}>
                    <span aria-hidden className="in-numeral text-carrier">{i + 1}</span>
                    <VStack gap={3}>
                      <Heading level={3} className="heading-block">
                        {step.title}
                      </Heading>
                      <Text as="p" color="secondary" className="leading-relaxed md:text-lg">
                        {step.body}
                      </Text>
                    </VStack>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="questions-title" className="pt-28 md:pt-36">
              <SectionTitle id="questions-title" className="mb-8">
                {name} details
              </SectionTitle>
              <FaqList items={questions} />
              <MoreLink href="/faq" className="mt-6">
                Dealer FAQ
              </MoreLink>
            </section>
          </div>
        </Container>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="others-title" data-band className="pt-8 md:pt-16">
          <Container>
            <Heading level={2} id="others-title" className="heading-block mb-8">
              Other carriers
            </Heading>
          </Container>
          <ul className="in-cp-doors">
            {others.map((other) => (
              <li key={other.id} data-carrier={other.slug}>
                <Link href={`/carriers/${other.slug}`} aria-label={`${other.name} port numbers`} className="in-cp-door">
                  <span aria-hidden className="in-cp-door-fill surface-carrier" />
                  <Container className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 md:py-9">
                    <span className="in-cp-door-name">{other.name.replace(/-/g, "\u2011")}</span>
                    <span className="flex items-center gap-5">
                      <CarrierMark
                        name={other.name}
                        slug={other.slug}
                        logoUrl={logoUrl(other.logo_path)}
                        index={carriers.indexOf(other)}
                        size="md"
                        className="border-0"
                      />
                      <span className="figure in-cp-door-price">{money(other.display_price_cents)}</span>
                    </span>
                  </Container>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ClosingCta
        title={`Order ${name} numbers in the portal`}
        body="Apply for a dealer account. We reply by email or WhatsApp."
      />
    </>
  )
}

/** Roughly how wide a name sets in ems of Outfit at its heaviest. */
const emWidth = (text: string) =>
  [...text].reduce((sum, c) => sum + (/[il.' ]/.test(c) ? 0.24 : /[fjrt\-\u2011]/.test(c) ? 0.38 : /[mwMW]/.test(c) ? 0.86 : /[A-Z&]/.test(c) ? 0.68 : 0.56), 0)

/** The name is set to fill the page: its width on one line, and its longest word's for phones. */
const nameSize = (name: string) =>
  ({ "--chars": emWidth(name).toFixed(2), "--word": Math.max(...name.split(" ").map(emWidth)).toFixed(2) }) as React.CSSProperties

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <VStack gap={1} className="py-3 sm:py-0">
      <dt>
        <Text type="supporting">{label}</Text>
      </dt>
      <dd>
        <Text weight="bold" className="text-xl leading-tight">{children}</Text>
      </dd>
    </VStack>
  )
}
