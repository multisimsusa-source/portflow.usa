import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { StatusTag } from "@/components/patterns/status-tag"
import { PageIntro } from "@/components/site/page-intro"
import { Section, SectionTitle } from "@/components/site/section"

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From your access request to numbers in your portal: how Portflow USA dealers join, add funds, order port numbers by zip code and area code, and get refunds.",
  alternates: { canonical: "/how-it-works" },
}

type Who = "You" | "We" | "Portal"
type Stage = { id: string; title: string; summary: string; steps: [Who, string][] }

const stages: Stage[] = [
  {
    id: "join",
    title: "Join",
    summary: "Every dealer is approved by hand. Nobody can order without our approval.",
    steps: [
      ["You", "Fill in the Request access form, or message us through the contact form or WhatsApp."],
      ["We", "Review your request and agree terms with you, including any special prices."],
      ["Portal", "Emails you a link to set your password."],
      ["You", "Sign in with Portal login. You are ready to order once your wallet has funds."],
    ],
  },
  {
    id: "funds",
    title: "Add funds",
    summary: "Orders are paid from a prepaid wallet. There is no card payment on the website.",
    steps: [
      ["You", "Send us the money, for example by bank transfer, and tell us on WhatsApp or by email."],
      ["We", "Check that it has arrived and add the amount to your wallet with the transfer reference."],
      ["Portal", "Updates your balance and emails you. The top-up appears in your wallet history."],
    ],
  },
  {
    id: "order",
    title: "Order",
    summary: "Pick a carrier, then give the zip code, area code and how many numbers you need.",
    steps: [
      ["You", "Choose the carrier, zip code, area code and quantity. The total and your balance after it show before you submit."],
      ["Portal", "Checks your balance, takes the total from your wallet and marks the order Processing."],
      ["We", "Fill the order from our supplier, automatically for carriers with a supplier connection and by hand for the rest."],
    ],
  },
  {
    id: "receive",
    title: "Receive",
    summary: "Numbers appear in your portal as they are filled. No refreshing.",
    steps: [
      ["Portal", "Shows each line the moment it is ready: phone number, account number, PIN and valid-until date."],
      ["You", "Copy a line, a column or the whole order, or export it to Excel or CSV, and start porting."],
      ["Portal", "Marks the order Completed when every number is delivered and emails you."],
    ],
  },
  {
    id: "refunds",
    title: "Refunds",
    summary: "You only pay for numbers you receive.",
    steps: [
      ["We", "Mark any lines that can't be filled, for example when the area code isn't available."],
      ["Portal", "Returns the money for those lines to your wallet straight away and records it in your history."],
      ["You", "See those lines as Refunded and can order again with another area code. A delivered number that doesn't work? Tell us and we refund it."],
    ],
  },
]

const whoColor = { You: "accent", We: "primary", Portal: "secondary" } as const

const statuses = [
  { label: "Processing", tone: "live", body: "Paid from your wallet and waiting for some or all of its numbers." },
  { label: "Completed", tone: "success", body: "Every number delivered." },
  { label: "Partly completed", tone: "brand", body: "Some numbers delivered, the rest refunded to your wallet." },
  { label: "Refunded", tone: "danger", body: "No numbers could be delivered. The full amount is back in your wallet." },
] as const

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        title="How it works"
        lead="From your first message to numbers in your portal. Who does what at each step, and what happens when a number can't be filled."
      >
        <nav aria-label="Stages">
          <HStack as="ul" gap={2} wrap="wrap">
            {stages.map((stage) => (
              <li key={stage.id}>
                <Button href={`#${stage.id}`} variant="secondary" size="sm" label={stage.title} />
              </li>
            ))}
          </HStack>
        </nav>
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {stages.map((stage) => (
          <section key={stage.id} id={stage.id} aria-labelledby={`${stage.id}-title`} className="grid scroll-mt-20 gap-6 border-b py-12 last:border-b-0 md:py-16 lg:grid-cols-12">
            <VStack gap={3} className="lg:col-span-4">
              <SectionTitle id={`${stage.id}-title`} className="md:text-[1.75rem]">
                {stage.title}
              </SectionTitle>
              <Text as="p" color="secondary" className="max-w-[36ch]">
                {stage.summary}
              </Text>
            </VStack>
            <ol className="flex flex-col divide-y rounded-lg border bg-card lg:col-span-8">
              {stage.steps.map(([who, text], i) => (
                <li key={i} className="grid grid-cols-[4.5rem_1fr] items-start gap-4 px-4 py-4 sm:grid-cols-[5.5rem_1fr] sm:px-5">
                  <Text weight="semibold" color={whoColor[who]} className="pt-px text-sm">
                    {who}
                  </Text>
                  <Text as="p">{text}</Text>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <Section title="Order statuses" band>
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {statuses.map((status) => (
            <VStack key={status.label} gap={2} hAlign="start" className="border-t py-6">
              <dt>
                <StatusTag tone={status.tone}>{status.label}</StatusTag>
              </dt>
              <dd>
                <Text color="secondary">{status.body}</Text>
              </dd>
            </VStack>
          ))}
        </dl>
        <Text as="p" type="supporting" className="mt-6 max-w-[65ch]">
          Each number line also has its own status: Waiting, Delivered or Refunded.
        </Text>
      </Section>

      <Section>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <SectionTitle className="md:text-[1.75rem]">Ready to start?</SectionTitle>
          <HStack gap={3} wrap="wrap">
            <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
            <Button href="/faq" variant="secondary" size="lg" label="Read the FAQ" />
          </HStack>
        </div>
      </Section>
    </>
  )
}
