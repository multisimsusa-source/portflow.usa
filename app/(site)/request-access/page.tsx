import type { Metadata } from "next"
import Image from "next/image"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AccessForm } from "@/components/site/access-form"
import { Container, Split } from "@/components/site/layout"
import { ClosingCta } from "@/components/site/closing-cta"
import { getPublicCarriers } from "@/lib/data/public"
import { cn } from "@/lib/utils"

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
      <div className="site-aurora relative isolate -mt-19 overflow-clip pt-19">
        <div className="info-access-photo">
          <Image
            src="/images/dealer.jpg"
            alt="A dealer checks a phone over a wooden counter, a second phone under his other hand"
            fill
            priority
            sizes="(min-width: 1024px) 62vw, 100vw"
          />
        </div>
        <Container className="pt-14 pb-24 md:pt-20 md:pb-32">
          <div data-hero-title>
            <Heading level={1} className="info-giant info-giant-access">
              Become a&nbsp;dealer
            </Heading>
          </div>
          <Split className="mt-10 lg:mt-16">
            <VStack data-hero-item className="lg:col-span-8">
              <AccessForm carriers={carriers.map((c) => c.name)} />
            </VStack>
            <VStack data-hero-item className="max-lg:order-first lg:sticky lg:top-32 lg:col-span-4 lg:self-start">
              <Text as="p" className="max-w-measure-lead text-xl leading-snug font-medium md:text-3xl md:leading-snug">
                Tell us about your business and the carriers you need. We review every request before opening an account.
              </Text>
            </VStack>
          </Split>
        </Container>
      </div>

      <section aria-labelledby="next-steps" className="overflow-clip pt-16 pb-28 md:pt-24 md:pb-40">
        <Container>
          <Heading level={2} id="next-steps" data-split-title="" className="info-stair-title mb-10 md:mb-16">
            Next steps
          </Heading>
          <ol className="flex flex-col gap-4">
            {next.map((step, index) => (
              <li key={step.title} className={cn("info-step", index === next.length - 1 ? "surface-bright" : "site-panel")}>
                <span aria-hidden className="info-step-figure figure">
                  {index + 1}
                </span>
                <VStack gap={3}>
                  <Heading level={3} className="info-step-title">
                    {step.title}
                  </Heading>
                  <Text as="p" color="secondary" className="max-w-measure-body text-base leading-relaxed md:text-lg">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </ol>
        </Container>
      </section>
    <ClosingCta
      title="Talk to us first"
      body="Ask about carriers, area codes, prices or the wallet."
      action={{ href: "/contact", label: "Send a message" }}
    />
    </>
  )
}
