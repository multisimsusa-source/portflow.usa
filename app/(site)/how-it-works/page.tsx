import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { StatusTag } from "@/components/patterns/status-tag"
import { StepNumber } from "@/components/patterns/step-number"
import { Photo } from "@/components/site/info/photo"
import { Split } from "@/components/site/layout"
import { PageIntro } from "@/components/site/page-intro"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { ClosingCta } from "@/components/site/closing-cta"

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
  const contact = await getContactDetails()

  return (
    <>
      <PageIntro
        title="The ordering process"
        lead="Get approved, add funds to your wallet, order by area code, and port the numbers into the new carrier."
        aside={
          <Photo
            src="/images/desk.jpg"
            alt="A laptop, a phone and a notepad on a desk"
            isPriority
            className="aspect-[4/3] lg:aspect-[5/4]"
          />
        }
      >
        <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
        <WhatsAppButton number={contact.whatsapp} size="lg" />
      </PageIntro>

      <Section>
        <Split>
          <VStack gap={4} className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <SectionTitle>From request to port</SectionTitle>
            <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
              Steps 1 and 2 happen once. After that, add funds and order whenever you need numbers.
            </Text>
          </VStack>

          <ol data-stagger className="relative lg:col-span-7 lg:col-start-6">
            {steps.map((step, i) => (
              <li key={step.title} className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-12 last:pb-0 md:grid-cols-[3rem_1fr] md:gap-x-6">
                {i < steps.length - 1 && <span aria-hidden className="absolute top-14 bottom-2 left-[1.375rem] w-px bg-border md:top-15 md:left-6" />}
                <StepNumber n={i + 1} size="lg" />
                <VStack gap={2} className="pt-2 md:pt-2.5">
                  <Heading level={3} className="heading-item">
                    {step.title}
                  </Heading>
                  <Text as="p" color="secondary" className="max-w-measure-body leading-relaxed md:text-lg">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </ol>
        </Split>
      </Section>

      <Section band>
        <VStack gap={4} className="mb-12 max-w-measure-body md:mb-16">
          <SectionTitle>You pay for the numbers you receive</SectionTitle>
          <Text as="p" color="secondary" className="text-lg leading-relaxed">
            Refunds go to your wallet, not your bank account, so you can reorder right away. Each refund appears in your wallet history.
          </Text>
        </VStack>

        <Grid columns={{ minWidth: 240, max: 3 }} gap={10}>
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
        </Grid>

        <VStack gap={5} className="mt-16 border-t pt-10 md:mt-20">
          <Heading level={3} className="heading-item">
            Order statuses in your portal
          </Heading>
          <dl data-stagger className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
            {statuses.map((status) => (
              <VStack key={status.label} gap={2} hAlign="start" className="sm:flex-row sm:gap-4">
                <dt className="shrink-0 sm:w-36">
                  <StatusTag tone={status.tone}>{status.label}</StatusTag>
                </dt>
                <dd>
                  <Text color="secondary">{status.body}</Text>
                </dd>
              </VStack>
            ))}
          </dl>
        </VStack>
      </Section>

      <ClosingCta title="Open a dealer account" body="Send your details and we'll contact you about approval and funds." />
    </>
  )
}

function RefundCase({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <VStack gap={3}>
      <Heading level={3} className="heading-item">
        {title}
      </Heading>
      <Text as="p" color="secondary" className="leading-relaxed">
        {children}
      </Text>
    </VStack>
  )
}
