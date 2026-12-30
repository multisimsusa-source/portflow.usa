import type { Metadata } from "next"
import Image from "next/image"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ClosingCta } from "@/components/site/closing-cta"
import { StepObject } from "@/components/site/info/step-objects"
import { StepTunnel } from "@/components/site/info/step-tunnel"
import { Container, Split } from "@/components/site/layout"
import { SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"
import { plural } from "@/lib/format"

export const metadata: Metadata = {
  title: "Ordering process",
  description:
    "The PortFlow USA process: dealer approval, wallet funding, ordering by zip code and area code, delivery and refunds.",
  alternates: { canonical: "/how-it-works" },
}

const steps = [
  {
    title: "Request access",
    body: "Send your business details and the carriers you need on the Become a dealer page, or message us on WhatsApp.",
  },
  {
    title: "Get approved",
    body: "We review each request and agree your price for each carrier. Once you're approved, we email you a link to set your password.",
  },
  {
    title: "Add funds",
    body: "Pay us directly, for example by bank transfer. We add the amount to your wallet and email you. The website doesn't take payments.",
  },
  {
    title: "Order",
    body: "Choose the carrier, zip code, area code and quantity. You see the total and your balance after it before you submit.",
  },
  {
    title: "Copy or export the numbers",
    body: "Each number appears in your portal as soon as it's filled, with its account number, PIN and valid-until date. Copy a line, a column or the whole order, or export it to Excel or CSV.",
  },
  {
    title: "Port before the valid-until date",
    body: "Enter the phone number, account number and PIN at the new carrier before the date shown on the line.",
  },
]

const statuses = [
  { label: "Processing", tone: "live", body: "Paid and waiting for some or all of its numbers." },
  { label: "Completed", tone: "success", body: "Every number delivered." },
  { label: "Partly completed", tone: "brand", body: "Some numbers delivered, the rest refunded to your wallet." },
  { label: "Refunded", tone: "danger", body: "No numbers could be delivered. The full amount is back in your wallet." },
] as const

export default async function HowItWorksPage() {
  const [contact, carriers] = await Promise.all([getContactDetails(), getPublicCarriers()])
  const example = carriers[0]

  return (
    <>
      <section className="in-hw-hero site-aurora">
        <Container className="in-hw-hero-inner relative">
          <div className="in-hw-plane-space">
            <div className="in-hw-plane">
              <Image src="/images/desk.jpg" alt="A laptop, a phone and a notepad on a desk" fill priority sizes="(min-width: 1024px) 70vw, 110vw" className="object-cover" />
            </div>
          </div>
          <div data-hero-title>
            <Heading level={1}>
              <span className="in-mask heading-page in-title-xl">
                <span data-line>The ordering</span>
              </span>{" "}
              <span className="in-mask heading-page in-title-xl">
                <span data-line>process</span>
              </span>
            </Heading>
          </div>
          <Split className="gap-8 pt-8 md:pt-12 lg:items-end lg:gap-8">
            <div data-hero-item className="lg:col-span-6">
              <Text as="p" className="max-w-measure-lead text-lg leading-relaxed md:text-2xl md:leading-relaxed">
                Get approved, add funds to your wallet, order by area code, and port the numbers into the new carrier.
              </Text>
            </div>
            <div data-hero-item className="lg:col-span-6">
              <HStack gap={3} wrap="wrap" className="lg:justify-end">
                <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
                <WhatsAppButton number={contact.whatsapp} size="lg" />
              </HStack>
            </div>
          </Split>
        </Container>
      </section>

      <section aria-labelledby="steps-title">
        <Container className="pt-24 pb-4 md:pt-40">
          <Split className="gap-6 lg:items-end lg:gap-10">
            <SectionTitle id="steps-title" className="in-title-lg lg:col-span-8">
              From request to port
            </SectionTitle>
            <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed lg:col-span-4 lg:pb-3">
              Steps 1 and 2 happen once. After that, add funds and order whenever you need numbers.
            </Text>
          </Split>
        </Container>
        <StepTunnel count={steps.length}>
          {steps.map((step, i) => (
            <li key={step.title} data-sheet className="in-hw-sheet" style={{ "--i": i } as React.CSSProperties}>
              <span aria-hidden className="in-hw-num">{i + 1}</span>
              <div className="in-hw-sheet-inner">
                <VStack gap={5} className="lg:justify-between">
                  <Heading level={3} className="in-hw-step-title">
                    {step.title}
                  </Heading>
                  <Text as="p" className="max-w-measure-lead leading-relaxed md:text-2xl md:leading-relaxed">
                    {step.body}
                  </Text>
                </VStack>
                {example && (
                  <StepObject step={i} carrier={example.name} priceCents={example.display_price_cents} validity={plural(example.validity_days, "day")} />
                )}
              </div>
              <span aria-hidden data-shade className="in-hw-shade" />
            </li>
          ))}
        </StepTunnel>
      </section>

      <section aria-labelledby="refunds-title" className="in-hw-paper">
        <Container>
          <SectionTitle id="refunds-title" className="in-title-xl">
            You pay for the numbers you receive
          </SectionTitle>
          <Text as="p" className="block max-w-measure-body pt-8 pb-14 text-lg leading-relaxed md:text-xl lg:ml-auto lg:pb-0">
            Refunds go to your wallet, not your bank account, so you can reorder right away. Each refund appears in your wallet history.
          </Text>
          <div className="in-hw-cases">
            <RefundCase title="Area code not available">
              If we can&apos;t fill some or all of the numbers, their cost goes back to your wallet automatically. Those lines show as Refunded, and
              you can order again with another area code.
            </RefundCase>
            <RefundCase title="A delivered number doesn't work">
              Send us the order number before its valid-until date. We check the number and refund it to your wallet if it&apos;s faulty.
            </RefundCase>
            <RefundCase title="After the valid-until date">
              Numbers that were delivered and worked aren&apos;t refunded after their valid-until date, whether you used them or not.
            </RefundCase>
          </div>
        </Container>
      </section>

      <section aria-labelledby="statuses-title" className="overflow-x-clip py-24 md:py-36">
        <Container>
          <Heading level={3} id="statuses-title" className="heading-block mb-10">
            Order statuses in your portal
          </Heading>
          <dl>
            {statuses.map((status) => (
              <div key={status.label} className="in-hw-status grid gap-3 lg:grid-cols-12 lg:items-end lg:gap-8">
                <dt className="in-hw-status-word lg:col-span-9" data-tone={status.tone}>
                  {status.label}
                </dt>
                <dd className="lg:col-span-3 lg:pb-2">
                  <Text className="md:text-lg">{status.body}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <ClosingCta title="Open a dealer account" body="Send your details and we'll contact you about approval and funds." />
    </>
  )
}

function RefundCase({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="in-hw-case">
      <Heading level={3} className="heading-block pb-3">
        {title}
      </Heading>
      <Text as="p" className="leading-relaxed md:text-lg">
        {children}
      </Text>
    </div>
  )
}
