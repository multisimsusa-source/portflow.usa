import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { StatusTag } from "@/components/patterns/status-tag"
import { Photo } from "@/components/site/info/photo"
import { PageIntro } from "@/components/site/page-intro"
import { Section, SectionTitle } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { ClosingCta } from "@/components/site/closing-cta"

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From your access request to numbers in your portal: how Portflow USA dealers join, add funds, order port numbers by zip code and area code, and get refunds.",
  alternates: { canonical: "/how-it-works" },
}

const steps = [
  {
    title: "Request access",
    body: "Fill in the Request access form with your business details and the carriers you need, or message us on WhatsApp.",
  },
  {
    title: "Get approved",
    body: "We review every request by hand and agree terms with you, including your price per carrier. Once approved, you get an email to set your password.",
  },
  {
    title: "Add funds",
    body: "Pay us directly, for example by bank transfer. We add the amount to your wallet and you get an email. There is no card payment on the website.",
  },
  {
    title: "Order",
    body: "Choose the carrier, zip code, area code and quantity. The total and your balance after it show before you submit, and the total comes from your wallet.",
  },
  {
    title: "Copy or export the lines",
    body: "Each number appears in your portal the moment it is filled, with its account number, PIN and valid-until date. Copy a line, a column or the whole order, or export it to Excel or CSV.",
  },
  {
    title: "Port before the valid-until date",
    body: "Enter the number, account number and PIN at the new carrier. Every line shows the last day it can be ported.",
  },
]

const statuses = [
  { label: "Processing", tone: "live", body: "Paid from your wallet and waiting for some or all of its numbers." },
  { label: "Completed", tone: "success", body: "Every number delivered." },
  { label: "Partly completed", tone: "brand", body: "Some numbers delivered, the rest refunded to your wallet." },
  { label: "Refunded", tone: "danger", body: "No numbers could be delivered. The full amount is back in your wallet." },
] as const

export default async function HowItWorksPage() {
  const contact = await getContactDetails()

  return (
    <>
      <PageIntro
        title="How it works"
        lead="Request access, add funds to your wallet, order by area code, and paste the lines into the new carrier."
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
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <VStack gap={4} className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <SectionTitle>From request to port</SectionTitle>
            <Text as="p" color="secondary" className="max-w-[40ch] text-lg leading-relaxed">
              What happens between your first message and a number ported into the new carrier, in order.
            </Text>
          </VStack>

          <ol className="relative lg:col-span-7 lg:col-start-6">
            {steps.map((step, i) => (
              <li key={step.title} className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-12 last:pb-0 md:grid-cols-[3.5rem_1fr]">
                {i < steps.length - 1 && <span aria-hidden className="absolute top-11 bottom-1 left-[1.375rem] w-px bg-border md:left-[1.75rem]" />}
                <span
                  aria-hidden
                  className="flex size-11 items-center justify-center rounded-full border bg-background text-sm font-semibold text-muted-foreground md:size-14 md:text-base"
                >
                  {i + 1}
                </span>
                <VStack gap={2} className="pt-2 md:pt-3.5">
                  <Heading level={3} className="heading-item">
                    {step.title}
                  </Heading>
                  <Text as="p" color="secondary" className="max-w-[56ch] leading-relaxed md:text-lg">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section band>
        <VStack gap={4} className="mb-12 max-w-[60ch] md:mb-16">
          <SectionTitle>You pay for the numbers you receive</SectionTitle>
          <Text as="p" color="secondary" className="text-lg leading-relaxed">
            Refunds go back to your wallet, not to your bank, so you can order again straight away. Every refund is a line in your wallet
            history.
          </Text>
        </VStack>

        <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-3">
          <RefundCase title="Area code not available">
            If some or all of the numbers can&apos;t be filled, for example because the area code isn&apos;t available, their price goes back to
            your wallet automatically. Those lines show as Refunded and you can order again with another area code.
          </RefundCase>
          <RefundCase title="A delivered number doesn't work">
            Tell us with the order number before its valid-until date. We check it, and if it is faulty we refund that number to your wallet.
          </RefundCase>
          <RefundCase title="After the valid-until date">
            A number that was delivered and worked is not refunded once its valid-until date has passed, used or not. Port each line inside its
            window.
          </RefundCase>
        </div>

        <VStack gap={5} className="mt-16 border-t pt-10 md:mt-20">
          <Heading level={3} className="heading-item">
            Order statuses in your portal
          </Heading>
          <dl className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
            {statuses.map((status) => (
              <div key={status.label} className="flex flex-col items-start gap-2 sm:flex-row sm:gap-4">
                <dt className="shrink-0 sm:w-36">
                  <StatusTag tone={status.tone}>{status.label}</StatusTag>
                </dt>
                <dd>
                  <Text color="secondary">{status.body}</Text>
                </dd>
              </div>
            ))}
          </dl>
        </VStack>
      </Section>

      <ClosingCta title="Ready to order?" body="Request access and we will be in touch about approval and funds." />
    </>
  )
}

function RefundCase({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <VStack gap={3}>
      <Heading level={3} className="text-lg font-semibold">
        {title}
      </Heading>
      <Text as="p" color="secondary" className="leading-relaxed">
        {children}
      </Text>
    </VStack>
  )
}
