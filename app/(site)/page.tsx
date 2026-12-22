import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { AreaCodeMap } from "@/components/site/area-code-map"
import { CarrierFields } from "@/components/site/carrier-fields"
import { FaqList } from "@/components/site/faq-list"
import { Section } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { buttonVariants } from "@/components/ui/button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"
import { faqs } from "@/lib/faq"
import { site } from "@/lib/site"

const reasons = [
  {
    title: "Numbers appear as they're filled",
    body: "No refreshing and no waiting for the whole order. Each line shows up in your portal the moment it's ready.",
  },
  {
    title: "Zip code and area code on every order",
    body: "Ask for the area code you need. If it isn't available, those numbers are refunded to your wallet automatically.",
  },
  {
    title: "Bulk without a ceiling",
    body: "Order one number or hundreds at once, then copy a whole column or export the order to Excel.",
  },
  {
    title: "Your own prices, one wallet",
    body: "Approved dealers order at their own price per carrier, paid from a prepaid wallet with a full history.",
  },
]

const steps = [
  { title: "Request access", body: "Send your business details and the carriers you need. We approve dealers one by one." },
  { title: "Add funds", body: "Pay us directly, for example by bank transfer, and we add it to your wallet." },
  { title: "Order and port", body: "Pick a carrier, zip code, area code and quantity. Copy or export the lines as they arrive." },
]

export default async function HomePage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: site.description,
    ...(contact.email && { email: contact.email }),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="border-b">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-16 md:px-8 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-20">
          <div className="flex flex-col justify-center gap-6 lg:col-span-6 lg:pr-6">
            <h1 className="type-display text-[2.375rem] sm:text-[3rem] lg:text-[3rem] xl:text-[3.375rem]">Port numbers in the area code you choose</h1>
            <p className="max-w-[44ch] text-lg text-muted-foreground">
              Phone number, account number and PIN for every line, straight into your dealer portal.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/request-access" className={buttonVariants({ size: "lg" })}>
                Become a dealer
              </Link>
              <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
            </div>
          </div>
          <div className="lg:col-span-6">
            <AreaCodeMap />
          </div>
        </div>
      </section>

      <Section
        id="carriers"
        title="Carriers and prices"
        intro="Standard prices per number. Approved dealers order at their own price inside the portal."
      >
        <CarrierFields carriers={carriers} />
      </Section>

      <Section band>
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 className="type-title text-[1.75rem] md:text-[2.125rem] lg:col-span-4">Built for dealers who order in bulk</h2>
          <dl className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {reasons.map((reason) => (
              <div key={reason.title} className="flex flex-col gap-2 border-t py-6">
                <dt className="text-lg font-semibold">{reason.title}</dt>
                <dd className="text-muted-foreground">{reason.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section title="How it works">
        <ol className="grid gap-8 md:grid-cols-3 md:gap-0">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3 md:pr-8">
              <div className="flex items-center gap-3">
                <span className="num grid size-9 shrink-0 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                {index < steps.length - 1 && <span aria-hidden className="hidden h-px flex-1 bg-input md:block" />}
              </div>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="max-w-[34ch] text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <Link href="/how-it-works" className={buttonVariants({ variant: "link", className: "mt-8" })}>
          The full process
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </Section>

      <Section title="Common questions" band>
        <FaqList items={faqs.slice(0, 5)} />
        <Link href="/faq" className={buttonVariants({ variant: "link", className: "mt-6" })}>
          All questions
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </Section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex flex-col gap-2">
            <h2 className="type-title text-[1.75rem]">Start ordering port numbers</h2>
            <p className="opacity-90">Request access today. We review every dealer personally.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/request-access" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Become a dealer
            </Link>
            <WhatsAppButton number={contact.whatsapp} variant="outline" size="lg" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10" />
          </div>
        </div>
      </section>
    </>
  )
}
