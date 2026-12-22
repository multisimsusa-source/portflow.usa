import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { PageIntro } from "@/components/site/page-intro"

/** Long-form legal text: one readable column, numbered sections, no decoration. */
export function LegalPage({ title, updated, lead, children }: { title: string; updated: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <PageIntro title={title} lead={lead}>
        <Text type="supporting">Last updated {updated}</Text>
      </PageIntro>
      <article className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <VStack gap={4} className="max-w-[68ch]">
          {children}
        </VStack>
      </article>
    </>
  )
}

/** A numbered section title inside a legal page. */
export function LegalHeading({ children }: { children: React.ReactNode }) {
  return (
    <Heading level={2} className="mt-8 text-xl tracking-tight first:mt-0">
      {children}
    </Heading>
  )
}

/** One paragraph of legal text. */
export function LegalText({ children }: { children: React.ReactNode }) {
  return (
    <Text as="p" className="leading-relaxed">
      {children}
    </Text>
  )
}

/** A bulleted list of legal points. */
export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-muted-foreground">
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          <Text className="leading-relaxed">{item}</Text>
        </li>
      ))}
    </ul>
  )
}

/** "Questions: email, or contact us." with the owner's address when it is set. */
export function LegalContact({ lead, email }: { lead: string; email: string | null }) {
  return (
    <LegalText>
      {lead}:{" "}
      {email ? (
        <Link href={`mailto:${email}`} type="inherit" hasUnderline>
          {email}
        </Link>
      ) : (
        <Link href="/contact" type="inherit" hasUnderline>
          contact us
        </Link>
      )}
      .
    </LegalText>
  )
}

export const LEGAL_UPDATED = "22 December 2026"
