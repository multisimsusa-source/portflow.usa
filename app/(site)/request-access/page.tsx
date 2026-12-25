import type { Metadata } from "next"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AccessForm } from "@/components/site/access-form"
import { Container, Split } from "@/components/site/layout"
import { ClosingCta } from "@/components/site/closing-cta"
import { getPublicCarriers } from "@/lib/data/public"
import { Photo } from "@/components/site/info/photo"
import { StepNumber } from "@/components/patterns/step-number"

export const metadata: Metadata = {
  title: "Become a dealer",
  description: "Apply for a PortFlow USA dealer account to order port numbers by carrier, zip code and area code.",
  alternates: { canonical: "/request-access" },
}

const next = [
  { title: "We review your request", body: "We may contact you by email or WhatsApp to agree terms." },
  {
    title: "We approve you and set your prices",
    body: "We email you a link to set your password. Your price for each carrier shows in your portal.",
  },
  {
    title: "You add funds and order",
    body: "Pay us directly, for example by bank transfer, and we add the amount to your wallet. Then choose a carrier, zip code, area code and quantity.",
  },
]

export default async function RequestAccessPage() {
  const carriers = await getPublicCarriers()

  return (
    <>
    <Container className="motion-rise pt-12 pb-20 md:pt-20 md:pb-28">
    <Split className="lg:grid-rows-[auto_1fr] lg:gap-y-14">
      <VStack gap={5} className="lg:col-span-5">
        <Heading level={1} textWrap="balance" className="heading-page">
          Become a dealer
        </Heading>
        <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
          Tell us about your business and the carriers you need. We review every request before opening an account.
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
              <li key={step.title} className="grid grid-cols-[2.25rem_1fr] gap-x-4">
                <StepNumber n={index + 1} />
                <VStack gap={1} className="pt-1.5">
                  <Text as="h3" weight="semibold">
                    {step.title}
                  </Text>
                  <Text as="p" type="supporting" className="leading-relaxed">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </VStack>
        </VStack>

        <Photo isPriority src="/images/dealer.jpg" alt="A dealer checks a phone over a wooden counter, a second phone under his other hand" sizes="(min-width: 1024px) 26rem, 100vw" className="aspect-[4/3]" />
      </VStack>
    </Split>
    </Container>
    <ClosingCta
      title="Questions before you apply?"
      body="Ask about carriers, area codes, prices or how funds work."
      action={{ href: "/contact", label: "Send a message" }}
    />
    </>
  )
}
