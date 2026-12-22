import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRightIcon } from "lucide-react"

import { CarrierMark, mapField } from "@/components/patterns/carrier-mark"
import { FaqList } from "@/components/site/faq-list"
import { Section } from "@/components/site/section"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { buttonVariants } from "@/components/ui/button"
import { getContactDetails, getPublicCarrier, getPublicCarriers, logoUrl } from "@/lib/data/public"
import { money, plural } from "@/lib/format"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPublicCarriers()).map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const carrier = await getPublicCarrier((await params).slug)
  if (!carrier) return {}
  return {
    title: `${carrier.name} port numbers`,
    description: `${carrier.name} port numbers from ${money(carrier.display_price_cents)} each, valid for ${plural(carrier.validity_days, "day")}. Choose the zip code and area code. Phone number, account number and PIN for every line.`,
    alternates: { canonical: `/carriers/${carrier.slug}` },
  }
}

export default async function CarrierPage({ params }: Props) {
  const { slug } = await params
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])
  const index = carriers.findIndex((c) => c.slug === slug)
  const carrier = carriers[index]
  if (!carrier) notFound()

  const others = carriers.filter((c) => c.slug !== slug)
  const receive = [
    ["Phone number", "A working US number in the area code you asked for."],
    ["Account number", "The account number the new carrier asks for at port-in."],
    ["PIN", "The transfer PIN for that account."],
    ["Zip code and area code", "As you ordered them, on every line."],
    ["Valid until", `The last day to port it: ${plural(carrier.validity_days, "day")} after delivery.`],
  ] as const
  const questions = [
    {
      q: `How much does a ${carrier.name} port number cost?`,
      a: `The standard price is ${money(carrier.display_price_cents)} per number. Approved dealers see their own price for each carrier in the portal before they order.`,
    },
    {
      q: `How long is a ${carrier.name} port number valid?`,
      a: `${plural(carrier.validity_days, "day")} from delivery. Each delivered line shows its valid-until date, the last day the number can be ported.`,
    },
    {
      q: `Can I choose the area code for ${carrier.name} numbers?`,
      a: "Yes. Every order has a zip code and an area code. If that area code isn't available, the numbers that can't be filled are refunded to your wallet automatically, and you can order again with another one.",
    },
    {
      q: `How fast do ${carrier.name} numbers arrive?`,
      a: `Usual delivery time: ${carrier.delivery_time}. Numbers appear in your portal as they are filled, so you can start porting before the whole order is done.`,
    },
  ]

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${carrier.name} port number`,
    description: `A ${carrier.name} port number with account number and PIN, valid for ${plural(carrier.validity_days, "day")}.`,
    brand: { "@type": "Organization", name: site.name },
    offers: {
      "@type": "Offer",
      price: (carrier.display_price_cents / 100).toFixed(2),
      priceCurrency: "USD",
      url: `${site.url}/carriers/${carrier.slug}`,
      seller: { "@type": "Organization", name: site.name },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className={cn(mapField(index))}>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-10 pb-14 md:px-8 md:pt-14 md:pb-20 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <nav aria-label="Breadcrumb" className="text-sm">
              <ol className="flex flex-wrap items-center gap-1.5 opacity-80">
                <li>
                  <Link href="/#carriers" className="underline-offset-4 hover:underline">
                    Carriers
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page">{carrier.name}</li>
              </ol>
            </nav>
            <div className="flex items-center gap-4">
              <CarrierMark name={carrier.name} logoUrl={logoUrl(carrier.logo_path)} index={index} size="lg" className="ring-1 ring-current/15" />
              <h1 className="type-display text-[2.25rem] md:text-[3rem]">{carrier.name} port numbers</h1>
            </div>
            <p className="max-w-[48ch] text-lg">
              Phone number, account number and PIN for every line, in the zip code and area code you choose.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/request-access" className={buttonVariants({ size: "lg" })}>
                Become a dealer
              </Link>
              <WhatsAppButton
                number={contact.whatsapp}
                size="lg"
                label="Get numbers"
                message={`Hi, I'd like ${carrier.name} port numbers.`}
                className="border-current/30 bg-transparent text-current hover:bg-current/10"
              />
            </div>
          </div>

          <dl className="grid grid-cols-2 content-end gap-x-6 gap-y-6 border-t border-current/20 pt-6 lg:col-span-4 lg:col-start-9 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="col-span-2 flex flex-col gap-1">
              <dt className="text-sm opacity-80">Standard price</dt>
              <dd className="flex items-baseline gap-1.5">
                <span className="type-title text-[3rem] leading-none tabular-nums">{money(carrier.display_price_cents)}</span>
                <span className="text-sm opacity-80">per number</span>
              </dd>
            </div>
            <Fact label="Line type">{carrier.line_type}</Fact>
            <Fact label="Valid for">{plural(carrier.validity_days, "day")}</Fact>
            <Fact label="Usual delivery" wide>
              {carrier.delivery_time}
            </Fact>
          </dl>
        </div>
      </section>

      <Section title="What you receive for each number">
        <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {receive.map(([label, body]) => (
            <div key={label} className="flex flex-col gap-1.5 border-t py-6">
              <dt className="font-semibold">{label}</dt>
              <dd className="text-muted-foreground">{body}</dd>
            </div>
          ))}
          <div className="flex flex-col gap-1.5 border-t py-6">
            <dt className="font-semibold">Copy and export</dt>
            <dd className="text-muted-foreground">Copy a line, a column or the whole order, or export it to Excel or CSV.</dd>
          </div>
        </dl>
        <p className="mt-6 max-w-[65ch] text-sm text-muted-foreground">
          The price on this page is the standard price. Approved dealers order at their own price per carrier, paid from a prepaid wallet.
        </p>
      </Section>

      <Section title={`${carrier.name} questions`} band>
        <FaqList items={questions} />
        <Link href="/faq" className={buttonVariants({ variant: "link", className: "mt-6" })}>
          All questions
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      </Section>

      {others.length > 0 && (
        <Section title="Other carriers">
          <ul className="flex flex-wrap gap-3">
            {others.map((other) => {
              const i = carriers.indexOf(other)
              return (
                <li key={other.id}>
                  <Link
                    href={`/carriers/${other.slug}`}
                    className="flex items-center gap-3 rounded-lg border bg-card py-2 pr-4 pl-2 transition-colors hover:border-ring"
                  >
                    <CarrierMark name={other.name} logoUrl={logoUrl(other.logo_path)} index={i} size="sm" />
                    <span className="font-semibold">{other.name}</span>
                    <span className="num text-sm text-muted-foreground">{money(other.display_price_cents)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      )}
    </>
  )
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1", wide && "col-span-2")}>
      <dt className="text-sm opacity-80">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  )
}
