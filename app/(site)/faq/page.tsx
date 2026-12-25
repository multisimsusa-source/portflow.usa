import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { FaqList } from "@/components/site/faq-list"
import { Container, Split } from "@/components/site/layout"
import { PageIntro } from "@/components/site/page-intro"
import { type Faq, faqs } from "@/lib/faq"
import { ClosingCta } from "@/components/site/closing-cta"
import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "Port number questions",
  description:
    "What a port number is, what you receive, how fast numbers arrive, how long they're valid, how to become a dealer and how the wallet works.",
  alternates: { canonical: "/faq" },
}

/** Topics for the questions in lib/faq.ts, matched by question; anything new lands in "More questions". */
const topics: { id: string; title: string; questions: string[] }[] = [
  {
    id: "port-numbers",
    title: "Port numbers",
    questions: ["What is a port number?", "What do I receive for each number?", "How long is a number valid?"],
  },
  {
    id: "ordering",
    title: "Ordering and delivery",
    questions: ["Can I choose the area code?", "Is there a minimum or maximum order?", "How fast do numbers arrive?"],
  },
  {
    id: "account",
    title: "Account and funds",
    questions: ["How do I become a dealer?", "How do funds work?", "Can I pay on the website?"],
  },
  {
    id: "refunds",
    title: "Problems and refunds",
    questions: ["What if a delivered number doesn't work?"],
  },
]

function groupFaqs(items: Faq[]) {
  const groups = topics.map((topic) => ({
    ...topic,
    items: topic.questions.map((q) => items.find((f) => f.q === q)).filter((f): f is Faq => Boolean(f)),
  }))
  const placed = new Set(topics.flatMap((t) => t.questions))
  const rest = items.filter((f) => !placed.has(f.q))
  if (rest.length) groups.push({ id: "more", title: "More questions", questions: [], items: rest })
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
      <PageIntro title="Frequently asked questions" lead="Port numbers, ordering, funds and refunds. If your question isn't here, message us.">
        <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
        <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I have a question about port numbers." />
      </PageIntro>

      <Container className="py-14 md:py-20">
      <Split className="gap-10">
        <nav aria-label="Topics" className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <Text type="supporting" className="mb-3 hidden lg:block">
            Topics
          </Text>
          <ul className="flex flex-wrap gap-2 lg:max-w-60 lg:flex-col lg:gap-1">
            {groups.map((group) => (
              <li key={group.id}>
                <Link
                  href={`#${group.id}`}
                  className="flex min-h-11 items-center rounded-lg border px-3 text-sm transition-colors hover:bg-muted lg:border-0 lg:px-0 lg:text-base lg:hover:bg-transparent lg:hover:text-foreground"
                >
                  <HStack as="span" gap={2} vAlign="center" className="justify-between lg:w-full">
                    {group.title}
                    <Text type="supporting" className="num">
                      {group.items.length}
                    </Text>
                  </HStack>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <VStack gap={0} className="lg:col-span-9">
          {groups.map((group, i) => (
            <section key={group.id} id={group.id} aria-labelledby={`${group.id}-title`} className={i > 0 ? "scroll-mt-24 pt-16 md:pt-20" : "scroll-mt-24"}>
              <Heading level={2} id={`${group.id}-title`} className="heading-block mb-6">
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
