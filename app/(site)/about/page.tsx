import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Photo } from "@/components/site/info/photo"
import { StepNumber } from "@/components/patterns/step-number"
import { Split } from "@/components/site/layout"
import { PageIntro } from "@/components/site/page-intro"
import { Section, SectionTitle } from "@/components/site/section"
import { ClosingCta } from "@/components/site/closing-cta"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "About",
  description: "Portflow USA supplies port numbers to approved US wireless dealers through a dealer portal with a prepaid wallet.",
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

export default async function AboutPage() {
  const contact = await getContactDetails()
  return (
    <>
      <PageIntro
        title="About Portflow USA"
        lead="We supply port numbers to US wireless dealers. Each number comes with its account number and PIN, in the area code you order."
        aside={<Photo src="/images/about.jpg" alt="A phone store display wall with phones and cases on oak shelves" isPriority className="aspect-[4/3] lg:aspect-[5/4]" />}
      >
        <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
        <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
      </PageIntro>

      <Section>
        <Split className="gap-8">
          <SectionTitle className="lg:col-span-5">Who we work with</SectionTitle>
          <VStack gap={5} className="lg:col-span-7">
            <Text as="p" className="max-w-measure-body text-lg leading-relaxed md:text-xl">
              Phone shops and wireless dealers in the US who use port numbers to sign customers up on port-in offers, often in large batches.
            </Text>
            <Text as="p" color="secondary" className="max-w-measure-body text-lg leading-relaxed">
              They need the right carrier and area code, correct account details, and numbers that arrive while they&apos;re still valid. The
              dealer portal shows each number as soon as it&apos;s filled, ready to copy or export.
            </Text>
            <Text as="p" color="secondary" className="max-w-measure-body text-lg leading-relaxed">
              We sell to dealers only, not to the public.
            </Text>
          </VStack>
        </Split>
      </Section>

      <Section band>
        <Split className="items-center">
          <Photo
            src="/images/hero-store.jpg"
            alt="A dealer checking an order on a tablet while a customer holds a phone"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5]"
          />
          <VStack gap={8} className="lg:col-span-6 lg:col-start-7">
            <VStack gap={4}>
              <SectionTitle>How dealers are approved</SectionTitle>
              <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
                Every account is approved by us before it can order.
              </Text>
            </VStack>
            <ol className="flex flex-col gap-6">
              {approval.map((item, i) => (
                <li key={item.title} className="grid grid-cols-[2.25rem_1fr] gap-x-4">
                  <StepNumber n={i + 1} />
                  <VStack gap={1} className="pt-1">
                    <Heading level={3} className="heading-item">
                      {item.title}
                    </Heading>
                    <Text as="p" color="secondary" className="leading-relaxed">
                      {item.body}
                    </Text>
                  </VStack>
                </li>
              ))}
            </ol>
          </VStack>
        </Split>
      </Section>

      <Section title="How we work with dealers">
        <dl className="grid grid-cols-1 gap-x-16 gap-y-10 md:grid-cols-2">
          {commitments.map((item) => (
            <VStack key={item.title} gap={2} className="max-w-measure-lead">
              <dt>
                <Heading level={3} className="heading-item">
                  {item.title}
                </Heading>
              </dt>
              <dd>
                <Text color="secondary" className="leading-relaxed">
                  {item.body}
                </Text>
              </dd>
            </VStack>
          ))}
        </dl>
      </Section>

      <ClosingCta title="Apply for a dealer account" body="Tell us about your business and the carriers you need. We reply by email or WhatsApp." />
    </>
  )
}
