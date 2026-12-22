import type { Metadata } from "next"
import Link from "next/link"

import { FaqList } from "@/components/site/faq-list"
import { PageIntro } from "@/components/site/page-intro"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { buttonVariants } from "@/components/ui/button"
import { getContactDetails } from "@/lib/data/public"
import { faqs } from "@/lib/faq"

export const metadata: Metadata = {
  title: "Questions about port numbers",
  description:
    "What a port number is, what you receive, how fast numbers arrive, how long they are valid, how to become a dealer and how the wallet works.",
  alternates: { canonical: "/faq" },
}

export default async function FaqPage() {
  const contact = await getContactDetails()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageIntro title="Questions" lead="What dealers ask before their first order. Something missing? Ask us directly." />
      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <FaqList items={faqs} />
        </div>
        <aside className="flex flex-col gap-3 lg:col-span-3 lg:col-start-10">
          <h2 className="type-title text-xl">Still have a question?</h2>
          <p className="text-sm text-muted-foreground">Message us and we will answer it.</p>
          <div className="flex flex-wrap gap-2">
            <WhatsAppButton number={contact.whatsapp} />
            <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
              Contact form
            </Link>
          </div>
        </aside>
      </section>
    </>
  )
}
