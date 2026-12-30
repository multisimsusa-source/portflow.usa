import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { VStack } from "@astryxdesign/core/VStack"

import { FaqList } from "@/components/site/faq-list"
import { TopicIndex } from "@/components/site/forms/topic-index"
import { Container, Split } from "@/components/site/layout"
import { PageIntro } from "@/components/site/page-intro"
import { type Faq, faqs } from "@/lib/faq"
import { ClosingCta } from "@/components/site/closing-cta"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Port number FAQ",
  description:
    "Port numbers explained: what each one includes, delivery times, validity, dealer approval and the wallet.",
  alternates: { canonical: "/faq" },
}

/** Topics for the questions in lib/faq.ts, matched by question; anything new lands in "Other topics". */
const topics: { id: string; title: string; questions: string[] }[] = [
  {
    id: "port-numbers",
    title: "Port numbers",
    questions: ["Port numbers explained", "Included with each number", "Validity"],
  },
  {
    id: "ordering",
    title: "Ordering and delivery",
    questions: ["Choosing the area code", "Order size", "Delivery time"],
  },
  {
    id: "account",
    title: "Account and funds",
    questions: ["Becoming a dealer", "Wallet and funds", "Payments"],
  },
  {
    id: "refunds",
    title: "Problems and refunds",
    questions: ["Faulty numbers"],
  },
]

function groupFaqs(items: Faq[]) {
  const groups = topics.map((topic) => ({
    ...topic,
    items: topic.questions.map((q) => items.find((f) => f.q === q)).filter((f): f is Faq => Boolean(f)),
  }))
  const placed = new Set(topics.flatMap((t) => t.questions))
  const rest = items.filter((f) => !placed.has(f.q))
  if (rest.length) groups.push({ id: "more", title: "Other topics", questions: [], items: rest })
  return groups.filter((g) => g.items.length > 0)
}

export default async function FaqPage() {
  const groups = groupFaqs(faqs)
  const contact = await getContactDetails()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageIntro title="Dealer FAQ" lead="Port numbers, ordering, funds and refunds. For anything else, message us.">
        <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
        <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to know more about port numbers." />
      </PageIntro>

      <Container className="py-10 md:py-28">
        <Split className="gap-12 lg:gap-14">
          <TopicIndex
            label="Topics"
            size="lg"
            className="lg:col-span-4 lg:self-start"
            items={groups.map((group) => ({ id: group.id, title: group.title, count: group.items.length }))}
          />

          <VStack gap={0} className="min-w-0 lg:col-span-8">
            {groups.map((group, i) => (
              <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className={cn("scroll-mt-36 lg:scroll-mt-28", i > 0 && "pt-24 md:pt-40")}>
                <Heading level={2} id={`${group.id}-title`} data-split-title="" className="info-topic-title mb-8 md:mb-12">
                  {group.title}
                </Heading>
                <FaqList items={group.items} />
              </section>
            ))}
          </VStack>
        </Split>
      </Container>

      <ClosingCta title="Ask us directly" body="Message us on WhatsApp with the carrier and area code you need." />
    </>
  )
}
