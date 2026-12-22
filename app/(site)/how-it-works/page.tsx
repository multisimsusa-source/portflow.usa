import type { Metadata } from "next"
import Link from "next/link"

import { PageIntro } from "@/components/site/page-intro"
import { Section } from "@/components/site/section"
import { StatusTag } from "@/components/patterns/status-tag"
import { buttonVariants } from "@/components/ui/button"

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

const whoClass = { You: "text-primary", We: "text-foreground", Portal: "text-muted-foreground" } as const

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
        <nav aria-label="Stages" className="flex flex-wrap gap-2">
          {stages.map((stage) => (
            <a key={stage.id} href={`#${stage.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              {stage.title}
            </a>
          ))}
        </nav>
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {stages.map((stage) => (
          <section key={stage.id} id={stage.id} aria-labelledby={`${stage.id}-title`} className="grid scroll-mt-20 gap-6 border-b py-12 last:border-b-0 md:py-16 lg:grid-cols-12">
            <div className="flex flex-col gap-3 lg:col-span-4">
              <h2 id={`${stage.id}-title`} className="type-title text-[1.75rem]">
                {stage.title}
              </h2>
              <p className="max-w-[36ch] text-muted-foreground">{stage.summary}</p>
            </div>
            <ol className="flex flex-col divide-y rounded-lg border bg-card lg:col-span-8">
              {stage.steps.map(([who, text], i) => (
                <li key={i} className="grid grid-cols-[4.5rem_1fr] items-start gap-4 px-4 py-4 sm:grid-cols-[5.5rem_1fr] sm:px-5">
                  <span className={`pt-px text-sm font-semibold ${whoClass[who]}`}>{who}</span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <Section title="Order statuses" band>
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {statuses.map((status) => (
            <div key={status.label} className="flex flex-col items-start gap-2 border-t py-6">
              <dt>
                <StatusTag tone={status.tone}>{status.label}</StatusTag>
              </dt>
              <dd className="text-muted-foreground">{status.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[65ch] text-sm text-muted-foreground">Each number line also has its own status: Waiting, Delivered or Refunded.</p>
      </Section>

      <Section>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <h2 className="type-title text-[1.75rem]">Ready to start?</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/request-access" className={buttonVariants({ size: "lg" })}>
              Become a dealer
            </Link>
            <Link href="/faq" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Read the FAQ
            </Link>
          </div>
        </div>
      </Section>
    </>
  )
}
