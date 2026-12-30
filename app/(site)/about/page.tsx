import type { Metadata } from "next"
import Image from "next/image"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ClosingCta } from "@/components/site/closing-cta"
import { Photo } from "@/components/site/info/photo"
import { Container, Split } from "@/components/site/layout"
import { SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About",
  description: "PortFlow USA supplies port numbers to approved US wireless dealers through a dealer portal with a prepaid wallet.",
  alternates: { canonical: "/about" },
}

/*
 * Client to supply: the owner's background and experience in the US mobile market (scope 4.2).
 * Until then this page states only how the service works, with no claims about scale or history.
 */

const approval = [
  {
    title: "You request access",
    body: "Send your business name, contact details and the carriers you need on the Become a dealer page or WhatsApp.",
  },
  {
    title: "We review your request",
    body: "We check every request before opening an account, and agree your price for each carrier.",
  },
  {
    title: "You set your password",
    body: "Once you're approved, we email you a link to set your password and sign in to the dealer portal.",
  },
]

const commitments = [
  {
    title: "The area code you ask for",
    body: "Every order carries the zip code and area code you choose. Numbers we can't fill in that area code are refunded, not swapped.",
  },
  {
    title: "You pay for what you receive",
    body: "Anything we can't deliver goes back to your wallet, and every transaction is in your wallet history.",
  },
  {
    title: "Account details stay in the portal",
    body: "Account numbers and PINs appear only in your signed-in portal. We never send them by email.",
  },
  {
    title: "No sales on the website",
    body: "Prices here are for reference. Dealers order and pay from a prepaid wallet in the portal, at their own price.",
  },
]

/** Each bar stands taller and brighter than the one before; the last is lit. */
const bars = ["in-ab-bar-dim", "in-ab-bar-mid", "surface-bright"]

export default async function AboutPage() {
  const contact = await getContactDetails()
  return (
    <>
      <section className="in-ab-hero">
        <div data-hero-photo className="absolute inset-0 -z-20">
          <Image src="/images/about.jpg" alt="A phone store display wall with phones and cases on oak shelves" fill priority sizes="100vw" className="object-cover" />
        </div>
        <div aria-hidden className="in-ab-shade absolute inset-0 -z-10" />
        <Container>
          <div data-hero-title>
            <Heading level={1}>
              <span className="in-mask in-ab-title">
                <span data-line>About</span>
              </span>{" "}
              <span className="in-mask in-ab-title">
                <span data-line>PortFlow USA</span>
              </span>
            </Heading>
          </div>
          <Split className="gap-7 pt-7 md:pt-10 lg:items-end lg:gap-8">
            <div data-hero-item className="lg:col-span-7">
              <Text as="p" className="max-w-measure-body text-lg leading-relaxed md:text-2xl md:leading-relaxed">
                We supply port numbers to US wireless dealers. Each number comes with its account number and PIN, in the area code you order.
              </Text>
            </div>
            <div data-hero-item className="lg:col-span-5">
              <HStack gap={3} wrap="wrap" className="lg:justify-end">
                <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
                <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
              </HStack>
            </div>
          </Split>
        </Container>
      </section>

      <section aria-labelledby="dealers-title" className="overflow-x-clip pt-24 md:pt-40">
        <Container className="pb-16 md:pb-28">
          <Heading level={2} id="dealers-title" className="heading-block pb-6 md:pb-8">
            Our dealers
          </Heading>
          <p data-scrub-text className="heading-statement">
            Phone shops and wireless dealers in the US who use port numbers to sign customers up on port-in offers, often in large batches.
          </p>
        </Container>
        <div className="in-ab-spread">
          <Photo
            src="/images/hero-store.jpg"
            alt="A dealer checking a stock list on a tablet across a phone store counter"
            sizes="(min-width: 1024px) 64vw, 100vw"
            isCut={false}
            className="mr-5 aspect-[4/3] rounded-l-none lg:mr-0 lg:aspect-[16/11]"
          />
          <Text as="p" className="block max-w-measure-lead px-5 text-lg leading-relaxed md:px-8 lg:pt-6 lg:pl-0 lg:text-xl lg:leading-relaxed">
            They need the right carrier and area code, correct account details, and numbers that arrive while they&apos;re still valid. The dealer
            portal shows each number as soon as it&apos;s filled, ready to copy or export.
          </Text>
        </div>
        <div className="in-ab-slab">
          <p className="heading-section in-title-lg">We sell to dealers only, not to the public.</p>
        </div>
      </section>

      <section aria-labelledby="approval-title" className="overflow-clip border-b pt-28 md:pt-48">
        <Container>
          <VStack gap={5} className="pb-12 lg:max-w-[62%] lg:pb-0">
            <SectionTitle id="approval-title" className="in-title-lg">
              Dealer approval
            </SectionTitle>
            <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed md:text-xl">
              Every account is approved by us before it can order.
            </Text>
          </VStack>
          <ol className="in-ab-bars pb-16 lg:pb-0">
            {approval.map((item, i) => (
              <li key={item.title} className={cn("in-ab-bar", bars[i])}>
                <span aria-hidden className="in-numeral">{i + 1}</span>
                <VStack gap={2}>
                  <Heading level={3} className="heading-block">
                    {item.title}
                  </Heading>
                  <Text as="p" color="secondary" className="leading-relaxed">
                    {item.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="commitments-title" data-band className="in-ab-hold">
        <div aria-hidden className="in-ab-hold-photo">
          <Image src="/images/dealer.jpg" alt="" fill sizes="100vw" className="object-cover" />
        </div>
        <Container className="in-ab-hold-over">
          <div className="in-ab-hold-title">
            <SectionTitle id="commitments-title" className="in-title-xl">
              Our commitments
            </SectionTitle>
          </div>
          <dl className="in-ab-promises">
            {commitments.map((item) => (
              <div key={item.title} className="in-ab-promise">
                <dt>
                  <Heading level={3} className="heading-section pb-4 md:pb-6">
                    {item.title}
                  </Heading>
                </dt>
                <dd>
                  <Text color="secondary" className="leading-relaxed md:text-xl md:leading-relaxed">
                    {item.body}
                  </Text>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <ClosingCta title="Apply for a dealer account" body="Tell us about your business and the carriers you need. We reply by email or WhatsApp." />
    </>
  )
}
