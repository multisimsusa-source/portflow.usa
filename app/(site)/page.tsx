import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AreaCodeMap } from "@/components/site/area-code-map"
import { CarrierCards } from "@/components/site/carrier-cards"
import { ClosingCta } from "@/components/site/closing-cta"
import { FaqList } from "@/components/site/faq-list"
import { SimFan } from "@/components/site/hero/sim-fan"
import { AccountSlices, type Slice } from "@/components/site/home/account-slices"
import { Bento } from "@/components/site/home/bento"
import { DeliveredLine } from "@/components/site/home/delivered-line"
import { Steps } from "@/components/site/home/steps"
import { Container } from "@/components/site/layout"
import { AmbientVideo } from "@/components/site/motion/ambient-video"
import { ScrollFilm, type FilmScene } from "@/components/site/motion/scroll-film"
import { MoreLink } from "@/components/site/more-link"
import { SectionTitle } from "@/components/site/section"
import { getContactDetails, getPublicCarriers, logoUrl } from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"

// Title and description come from the root layout; only the canonical URL is set here.
export const metadata: Metadata = { alternates: { canonical: "/" } }

const account: Slice[] = [
  {
    icon: "lock",
    title: "Private dealer portal",
    body: "Account numbers and PINs appear only in your signed-in portal, never in email.",
    image: "/images/desk.jpg",
  },
  {
    icon: "tag",
    title: "Your own price per carrier",
    body: "We agree your price for each carrier when you're approved.",
    image: "/images/about.jpg",
  },
  {
    icon: "zap",
    title: "Live order status",
    body: "See which numbers have arrived and which are still being filled.",
    image: "/images/dealer.jpg",
  },
  {
    icon: "whatsapp",
    title: "Support on WhatsApp",
    body: "Ask about a carrier, a price or an order in progress.",
    image: "/images/hands-phone.jpg",
  },
]

// The film: 51 area code tiles (50 states and DC) gather into the map, then close up into a SIM card.
const film: FilmScene[] = [
  { title: "Pick the area code", body: "Choose the code your customer wants, the carrier and how many lines you need.", from: 0.1, to: 0.37 },
  { title: "Watch it fill", body: "Numbers appear in your portal as they are delivered, one line at a time.", from: 0.41, to: 0.68 },
  { title: "Port it in", body: "Each number carries the account number and PIN that move it to your customer's new line.", from: 0.76, to: 1 },
]

export default async function HomePage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])
  const lookup = carriers.map((c) => ({
    slug: c.slug,
    name: c.name,
    logoUrl: logoUrl(c.logo_path),
    priceCents: c.display_price_cents,
  }))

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* The headline fills the window over a sea of real area codes, with the carriers' SIM cards held in
          front of it. The stage stays put while the carriers' sheet slides up over it. */}
      <section className="hh-hero relative -mt-19">
        <div className="hh-stage isolate">
          <div data-hero-photo className="absolute inset-0 -z-10">
            <AmbientVideo name="area-code-sea" isPriority className="absolute inset-0" />
          </div>
          <div aria-hidden className="sea-wash absolute inset-0 -z-10" />
          <div className="hh-copy">
            <div data-hero-title>
              <Heading level={1} className="heading-display">
                <span className="hh-line hh-line-lead">
                  <span data-line className="block">Port numbers in</span>
                </span>{" "}
                <span className="hh-line hh-line-main">
                  <span data-line className="text-brand block">your area code</span>
                </span>
              </Heading>
            </div>
            <div className="hh-pitch">
              <div data-hero-item>
                <Text as="p" className="text-lg leading-relaxed md:text-2xl md:leading-snug">
                  Every number comes with its account number and PIN, delivered to your dealer portal.
                </Text>
              </div>
              <div data-hero-item>
                <HStack gap={3} wrap="wrap">
                  <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
                  <Button href="#carriers" variant="secondary" size="lg" label="See prices" />
                </HStack>
              </div>
            </div>
          </div>
          <SimFan carriers={lookup} />
        </div>
      </section>

      <section id="carriers" className="hh-sheet">
        <Container>
          <div className="hh-sheet-title">
            <SectionTitle className="hh-sheet-heading">Carriers and prices</SectionTitle>
            <div data-reveal>
              <Text as="p" color="secondary" className="text-lg leading-relaxed md:text-xl">
                Standard price per number. Once you&apos;re approved, your own price shows in the portal.
              </Text>
            </div>
          </div>
          <CarrierCards carriers={carriers} />
        </Container>
      </section>

      <ScrollFilm name="map-to-sim" still="sim" title="How an order becomes a working line" scenes={film} />

      <section className="pt-10 md:pt-16">
        <AreaCodeMap carriers={lookup}>
          <VStack gap={3}>
            <SectionTitle>Carriers by area code</SectionTitle>
            <Text as="p" className="max-w-measure-lead text-lg leading-relaxed md:text-xl">
              Type an area code or pick a state.
            </Text>
          </VStack>
        </AreaCodeMap>
      </section>

      <DeliveredLine />

      <Bento />

      <Steps />

      <section className="pt-20 md:pt-32">
        <Container>
          <SectionTitle className="mb-8 max-w-2xl md:mb-12 md:ml-auto md:text-end">Included with every dealer account</SectionTitle>
        </Container>
        <AccountSlices items={account} />
      </section>

      <section className="story-faq py-20 md:py-36">
        <Container>
          <SectionTitle className="story-faq-title -ml-[0.04em]">Before you order</SectionTitle>
          <div data-reveal className="mt-10 grid gap-8 md:mt-16 lg:grid-cols-12">
            <div className="order-2 lg:sticky lg:top-32 lg:order-none lg:col-span-3 lg:self-start">
              <MoreLink href="/faq">All topics</MoreLink>
            </div>
            <div className="lg:col-span-9">
              <FaqList items={faqs.slice(0, 5)} />
            </div>
          </div>
        </Container>
      </section>

      <ClosingCta />
    </>
  )
}
