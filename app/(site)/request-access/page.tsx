import type { Metadata } from "next"
import Image from "next/image"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AccessForm } from "@/components/site/access-form"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "Become a dealer",
  description: "Request a Portflow USA dealer account to order port numbers by carrier, zip code and area code.",
  alternates: { canonical: "/request-access" },
}

const next = [
  { title: "We review your request", body: "We get your details by email and may message you to agree terms." },
  {
    title: "We approve you and set your prices",
    body: "You get an email with a link to set your password. Your price for each carrier shows in your portal.",
  },
  {
    title: "You add funds and order",
    body: "Pay us directly, for example by bank transfer, and we add it to your wallet. Then pick a carrier, zip code, area code and quantity.",
  },
]

export default async function RequestAccessPage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])

  return (
    <section className="motion-rise mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-20 md:px-8 md:pt-20 md:pb-28 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-14">
      <VStack gap={5} className="lg:col-span-5">
        <Heading level={1} textWrap="balance" className="heading-page">
          Become a dealer
        </Heading>
        <Text as="p" color="secondary" className="max-w-[44ch] text-lg leading-relaxed">
          Dealer accounts are approved one by one. Tell us about your business and the carriers you need.
        </Text>
      </VStack>

      <VStack className="lg:col-span-7 lg:row-span-2">
        <AccessForm carriers={carriers.map((c) => c.name)} />
      </VStack>

      <VStack gap={10} className="lg:col-span-5 lg:self-start">
        <VStack gap={6}>
          <Heading level={2} className="heading-item">
            What happens next
          </Heading>
          <VStack as="ol" gap={6}>
            {next.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-x-3">
                <Text weight="semibold" color="secondary" className="pt-px">
                  {index + 1}
                </Text>
                <VStack gap={1}>
                  <Heading level={3} className="text-base font-semibold">
                    {step.title}
                  </Heading>
                  <Text as="p" type="supporting" className="leading-relaxed">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </VStack>
        </VStack>

        {contact.whatsapp && (
          <VStack gap={3} hAlign="start" className="border-t pt-8">
            <Heading level={2} className="text-base font-semibold">
              Prefer to talk first
            </Heading>
            <Text as="p" type="supporting" className="max-w-[40ch]">
              Message us on WhatsApp with your questions before you apply.
            </Text>
            <WhatsAppButton number={contact.whatsapp} message="Hi, I would like to become a Portflow USA dealer." />
          </VStack>
        )}

        <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
          <Image
            src="/images/dealer.jpg"
            alt="A person behind the counter of a phone store"
            fill
            sizes="(min-width: 1024px) 26rem, 100vw"
            className="object-cover"
          />
        </span>
      </VStack>
    </section>
  )
}
