import type { Metadata } from "next"
import Link from "next/link"
import { MailIcon } from "lucide-react"

import { ContactForm } from "@/components/site/contact-form"
import { PageIntro } from "@/components/site/page-intro"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails, getPublicCarriers } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask about port numbers, carriers, prices or bulk orders. Send a message or chat with us on WhatsApp.",
  alternates: { canonical: "/contact" },
}

export default async function ContactPage() {
  const [carriers, contact] = await Promise.all([getPublicCarriers(), getContactDetails()])

  return (
    <>
      <PageIntro
        title="Contact us"
        lead="Questions about carriers, prices or a bulk order? Send a message, or chat with us on WhatsApp for the fastest answer."
      />
      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm carriers={carriers.map((c) => c.name)} />
        </div>
        <aside className="flex flex-col gap-10 lg:col-span-4 lg:col-start-9">
          <div className="flex flex-col gap-3">
            <h2 className="type-title text-xl">Chat with us</h2>
            <p className="text-sm text-muted-foreground">Ask about availability or send us a payment reference.</p>
            <WhatsAppButton number={contact.whatsapp} className="self-start" message="Hi, I have a question about port numbers." />
          </div>
          {contact.email && (
            <div className="flex flex-col gap-3">
              <h2 className="type-title text-xl">Email</h2>
              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <MailIcon className="size-4" aria-hidden />
                {contact.email}
              </a>
            </div>
          )}
          <div className="flex flex-col gap-3 border-t pt-8">
            <h2 className="type-title text-xl">Want to order?</h2>
            <p className="text-sm text-muted-foreground">
              Orders are placed in the dealer portal.{" "}
              <Link href="/request-access" className="text-primary underline-offset-4 hover:underline">
                Request dealer access
              </Link>{" "}
              or{" "}
              <Link href="/login" className="text-primary underline-offset-4 hover:underline">
                sign in
              </Link>
              .
            </p>
          </div>
        </aside>
      </section>
    </>
  )
}
