import { Children, isValidElement } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ClosingCta } from "@/components/site/closing-cta"
import { Container, Split } from "@/components/site/layout"

/** "3. Prices and the wallet" becomes "prices-and-the-wallet", the anchor for that section. */
function anchorFor(title: string) {
  return title
    .replace(/^\d+\.\s*/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

/**
 * Long-form legal text: a quiet header, one readable column, and from lg up a sticky
 * contents list on the left built from the page's LegalHeading titles.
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
  const sections = Children.toArray(children)
    .filter(
      (child): child is React.ReactElement<{ children: string }> =>
        isValidElement(child) && child.type === LegalHeading
    )
    .map((child) => String(child.props.children))

  return (
    <>
      <header className="border-b">
        <Container className="motion-rise">
          <VStack gap={5} className="pt-12 pb-12 md:pt-20 md:pb-16">
            <Heading level={1} textWrap="balance" className="heading-page">
              {title}
            </Heading>
            <Text
              as="p"
              color="secondary"
              className="max-w-measure-lead text-lg leading-relaxed"
            >
              {lead}
            </Text>
            <Text as="p" type="supporting">
              Last updated <time>{updated}</time>
            </Text>
          </VStack>
        </Container>
      </header>
      <Container className="pt-12 pb-20 md:pt-16 md:pb-28">
        <Split>
          {sections.length > 0 && (
            <nav
              aria-label="On this page"
              className="hidden lg:col-span-3 lg:block"
            >
              <VStack gap={4} className="sticky top-28">
                <Text weight="semibold" className="text-sm">
                  On this page
                </Text>
                <VStack as="ol" gap={2}>
                  {sections.map((section) => (
                    <li key={section}>
                      <Link
                        href={`#${anchorFor(section)}`}
                        color="secondary"
                        size="sm"
                        className="-my-1 inline-block py-1 hover:text-foreground"
                      >
                        {section}
                      </Link>
                    </li>
                  ))}
                </VStack>
              </VStack>
            </nav>
          )}
          <article className="min-w-0 lg:col-span-8 lg:col-start-5">
            <VStack gap={4} maxWidth="68ch">
              {children}
            </VStack>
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
  return (
    <Heading
      level={2}
      id={anchorFor(children)}
      className="heading-block mt-10 scroll-mt-24 first:mt-0"
    >
      {children}
    </Heading>
  )
}

/** One paragraph of legal text. */
export function LegalText({ children }: { children: React.ReactNode }) {
  return (
    <Text
      as="p"
      className="text-base leading-relaxed md:text-lg md:leading-relaxed"
    >
      {children}
    </Text>
  )
}

/** A bulleted list of legal points. */
export function LegalList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-3 pl-5 marker:text-muted-foreground">
      {items.map((item, i) => (
        <li key={i} className="pl-1">
          <Text className="text-base leading-relaxed md:text-lg md:leading-relaxed">
            {item}
          </Text>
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
