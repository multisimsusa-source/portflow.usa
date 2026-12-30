import { Children, isValidElement } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ClosingCta } from "@/components/site/closing-cta"
import { TopicIndex } from "@/components/site/forms/topic-index"
import { Container, Split } from "@/components/site/layout"

/** "3. Prices and the wallet" becomes "prices-and-the-wallet", the anchor for that section. */
function anchorFor(title: string) {
  return title
    .replace(/^\d+\.\s*/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** The page's children as clauses: each LegalHeading with everything up to the next one. */
function clausesOf(children: React.ReactNode) {
  const clauses: { title: string; heading: React.ReactNode; body: React.ReactNode[] }[] = []
  for (const child of Children.toArray(children)) {
    if (isValidElement<{ children: string }>(child) && child.type === LegalHeading)
      clauses.push({ title: String(child.props.children), heading: child, body: [] })
    else clauses.at(-1)?.body.push(child)
  }
  return clauses
}

/**
 * Long-form legal text: the title set across the page, a contents list that follows the reading,
 * and clauses hung from large numerals that light while they are being read.
 */
export function LegalPage({
  title,
  updated,
  lead,
  children,
}: {
  title: string
  updated: string
  lead: string
  children: React.ReactNode
}) {
  const clauses = clausesOf(children)

  return (
    <>
      <header className="info-legal-head site-aurora -mt-19 border-b pt-19">
        <Container className="pt-16 pb-12 md:pt-24 md:pb-16">
          <div data-hero-title>
            <Heading level={1} className="info-giant info-giant-legal">
              {title}
            </Heading>
          </div>
          <Split data-hero-item className="mt-10 items-end gap-6 md:mt-14 lg:gap-14">
            <Text as="p" className="max-w-measure-lead text-xl leading-snug font-medium md:text-3xl md:leading-snug lg:col-span-8 lg:col-start-5 lg:row-start-1">
              {lead}
            </Text>
            <Text as="p" color="secondary" className="lg:col-span-4 lg:col-start-1 lg:row-start-1">
              Last updated <time>{updated}</time>
            </Text>
          </Split>
        </Container>
      </header>
      <Container className="pt-6 pb-20 md:pb-28 lg:pt-24">
        <Split className="gap-14">
          <TopicIndex
            label="On this page"
            isLabelShown
            className="lg:col-span-4 lg:self-start"
            items={clauses.map(({ title }) => ({ id: anchorFor(title), title }))}
          />
          <article className="min-w-0 lg:col-span-8">
            {clauses.map(({ title, heading, body }) => (
              <section key={title} aria-labelledby={anchorFor(title)} className="info-clause">
                {heading}
                <VStack gap={5} className="info-clause-body mt-6 md:mt-8">
                  {body}
                </VStack>
              </section>
            ))}
          </article>
        </Split>
      </Container>
      <ClosingCta
        title="Help with our policies"
        body="Message us on WhatsApp or through the contact page."
      />
    </>
  )
}

/** A numbered section title inside a legal page; its anchor feeds the contents list. */
export function LegalHeading({ children }: { children: string }) {
  const [, n, words] = children.match(/^(\d+)\.\s*(.*)$/) ?? [null, null, children]
  return (
    <Heading level={2} id={anchorFor(children)} className="info-clause-title scroll-mt-40 lg:scroll-mt-32">
      {n && (
        <>
          <span className="info-clause-n" data-n={`${n}.`}>
            {n}.
          </span>{" "}
        </>
      )}
      <span>{words}</span>
    </Heading>
  )
}

/** One paragraph of legal text. */
export function LegalText({ children }: { children: React.ReactNode }) {
  return (
    <Text as="p" className="max-w-measure-body text-lg leading-relaxed md:text-xl md:leading-relaxed">
      {children}
    </Text>
  )
}

/** A list of legal points, each led by a short bar of light. */
export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="info-clause-list flex max-w-measure-body flex-col gap-5">
      {items.map((item, i) => (
        <li key={i} className="text-lg leading-relaxed md:text-xl md:leading-relaxed">
          <Text className="text-lg leading-relaxed md:text-xl md:leading-relaxed">{item}</Text>
        </li>
      ))}
    </ul>
  )
}

/** "Privacy enquiries: email, or contact us." with the owner's address when it is set. */
export function LegalContact({
  lead,
  email,
}: {
  lead: string
  email: string | null
}) {
  return (
    <LegalText>
      {lead}:{" "}
      {email ? (
        <Link href={`mailto:${email}`} type="inherit" weight="medium">
          {email}
        </Link>
      ) : (
        <Link href="/contact" type="inherit" weight="medium">
          contact us
        </Link>
      )}
      .
    </LegalText>
  )
}

export const LEGAL_UPDATED = "December 22, 2026"
