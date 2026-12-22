import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { PageIntro } from "@/components/site/page-intro"
import { Section, SectionTitle } from "@/components/site/section"

export const metadata: Metadata = {
  title: "About",
  description: "Portflow USA supplies port numbers to approved US wireless dealers through a dealer portal with a prepaid wallet.",
  alternates: { canonical: "/about" },
}

/*
 * Client to supply: the owner's background and experience in the US mobile market (scope 4.2).
 * Until then this page states only how the service works, with no claims about scale or history.
 */

const commitments = [
  {
    title: "Dealers only, approved one by one",
    body: "We sell to wireless dealers, not to the public. Every account is reviewed and approved before it can order.",
  },
  {
    title: "You pay for what you receive",
    body: "Numbers that can't be filled are refunded to your wallet straight away, and every movement is in your wallet history.",
  },
  {
    title: "Your choice of area code",
    body: "Every order carries the zip code and the area code you ask for. We never substitute a nearby area code.",
  },
  {
    title: "Account details stay in the portal",
    body: "Account numbers and PINs are shown only inside your signed-in portal. They are never sent by email.",
  },
]

export default function AboutPage() {
  return (
    <>
      <PageIntro
        title="About Portflow USA"
        lead="We supply port numbers to US wireless dealers: a working number with its account number and PIN, in the area code the dealer needs, delivered to a dealer portal."
      />

      <Section>
        <div className="grid gap-10 lg:grid-cols-12">
          <VStack gap={5} className="lg:col-span-7">
            <Text as="p" type="large" className="text-lg">
              Dealers use port numbers to bring customers in on port-in offers. What matters is getting the right carrier and area
              code, getting the account details right, and getting them quickly enough to use while the number is still valid.
            </Text>
            <Text as="p" type="large" color="secondary" className="text-lg">
              Portflow USA is built around that. Approved dealers order from a portal, pay from a prepaid wallet, and see each number
              the moment it is filled. Every carrier shows its price, line type, validity and usual delivery time before you order.
            </Text>
          </VStack>
        </div>
      </Section>

      <Section title="How we work with dealers" band>
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {commitments.map((item) => (
            <VStack key={item.title} gap={2} className="border-t py-6">
              <dt>
                <Text weight="semibold" className="text-lg">
                  {item.title}
                </Text>
              </dt>
              <dd>
                <Text color="secondary">{item.body}</Text>
              </dd>
            </VStack>
          ))}
        </dl>
      </Section>

      <Section>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <VStack gap={2}>
            <SectionTitle className="md:text-[1.75rem]">Work with us</SectionTitle>
            <Text as="p" color="secondary">
              Tell us about your business and the carriers you need.
            </Text>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
            <Button href="/contact" variant="secondary" size="lg" label="Contact us" />
          </HStack>
        </div>
      </Section>
    </>
  )
}
