import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Photo } from "@/components/site/info/photo"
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
    body: "Your business name, contact details and the carriers you need, through the Request access form or WhatsApp.",
  },
  {
    title: "We review it by hand",
    body: "Every request is read and checked before an account exists. We agree terms with you, including your price per carrier.",
  },
  {
    title: "You set your password",
    body: "Once approved, you get an email with a link to set your password and sign in to the dealer portal.",
  },
]

const commitments = [
  {
    title: "Your choice of area code",
    body: "Every order carries the zip code and area code you ask for. Numbers that can't be filled in that area code are refunded, not swapped.",
  },
  {
    title: "You pay for what you receive",
    body: "Anything that can't be delivered goes back to your wallet, and every movement is in your wallet history.",
  },
  {
    title: "Account details stay in the portal",
    body: "Account numbers and PINs are shown only inside your signed-in portal. They are never sent by email.",
  },
  {
    title: "Nothing sold on the website",
    body: "Prices here are for reference. Dealers order and pay from a prepaid wallet in the portal, at their own price.",
  },
]

export default async function AboutPage() {
  const contact = await getContactDetails()
  return (
    <>
      <PageIntro
        title="About Portflow USA"
        lead="We supply port numbers to US wireless dealers: a working number with its account number and PIN, in the area code you need."
        aside={<Photo src="/images/about.jpg" alt="A phone store display wall with phones and cases on oak shelves" isPriority className="aspect-[4/3] lg:aspect-[5/4]" />}
      >
        <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
        <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
      </PageIntro>

      <Section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-16">
          <SectionTitle className="lg:col-span-5">Who it&apos;s for</SectionTitle>
          <VStack gap={5} className="lg:col-span-7">
            <Text as="p" className="max-w-[60ch] text-lg leading-relaxed md:text-xl">
              Phone shops and wireless dealers in the US who use port numbers to bring customers in on port-in offers, often many at a time.
            </Text>
            <Text as="p" color="secondary" className="max-w-[60ch] text-lg leading-relaxed">
              What matters to them is the right carrier and area code, account details that are correct, and numbers that arrive quickly
              enough to use while they are still valid. Portflow USA is built around that: a portal where each number appears the moment it
              is filled, ready to copy or export.
            </Text>
            <Text as="p" color="secondary" className="max-w-[60ch] text-lg leading-relaxed">
              We sell to dealers only, not to the public.
            </Text>
          </VStack>
        </div>
      </Section>

      <Section band>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Photo
            src="/images/hero-store.jpg"
            alt="A dealer checking an order on a tablet while a customer holds a phone"
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="aspect-[4/3] lg:col-span-5 lg:aspect-[4/5]"
          />
          <VStack gap={8} className="lg:col-span-6 lg:col-start-7">
            <VStack gap={4}>
              <SectionTitle>How dealers are approved</SectionTitle>
              <Text as="p" color="secondary" className="max-w-[52ch] text-lg leading-relaxed">
                Nobody can order without our approval. It takes three short steps.
              </Text>
            </VStack>
            <ol className="flex flex-col gap-6">
              {approval.map((item, i) => (
                <li key={item.title} className="grid grid-cols-[2rem_1fr] gap-x-3">
                  <Text weight="semibold" color="secondary" className="pt-0.5">
                    {i + 1}
                  </Text>
                  <VStack gap={1}>
                    <Text weight="semibold" className="text-lg">
                      {item.title}
                    </Text>
                    <Text as="p" color="secondary" className="leading-relaxed">
                      {item.body}
                    </Text>
                  </VStack>
                </li>
              ))}
            </ol>
          </VStack>
        </div>
      </Section>

      <Section title="How we work with dealers">
        <dl className="grid grid-cols-1 gap-x-16 gap-y-10 md:grid-cols-2">
          {commitments.map((item) => (
            <VStack key={item.title} gap={2} className="max-w-[46ch]">
              <dt>
                <Heading level={3} className="text-lg font-semibold">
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

      <ClosingCta title="Work with us" body="Tell us about your business and the carriers you need. We review every dealer and reply by email." />
    </>
  )
}
