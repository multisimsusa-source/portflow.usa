import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { Container } from "@/components/site/layout"

/**
 * The one way a website page ends: a SIM card as wide as the window that lies back and stands up as
 * it scrolls in, with the title, one line, the main action (navy on the light) and WhatsApp on it.
 */
export async function ClosingCta({
  title = "Start ordering port numbers",
  body = "Apply for a dealer account. We review every request and reply by email or WhatsApp.",
  action = { href: "/request-access", label: "Become a dealer" },
}: {
  title?: string
  body?: string
  /** The panel's one lit button. Only the Request access page changes it. */
  action?: { href: string; label: string }
}) {
  const contact = await getContactDetails()
  return (
    <section aria-label={title} className="closing-cta overflow-x-clip pb-8 md:pb-16">
      <div className="closing-stage">
        <div className="surface-bright closing-sim">
          <Container className="grid gap-10 py-10 md:grid-cols-12 md:items-end md:gap-8 md:py-24 lg:py-32">
            <SimChip className="closing-chip md:order-2 md:col-span-4 md:justify-self-end md:self-center" />
            <VStack gap={6} hAlign="start" className="md:col-span-8">
              <Heading level={2} className="closing-title">
                {title}
              </Heading>
              <Text as="p" className="max-w-measure-lead text-lg leading-relaxed md:text-2xl md:leading-relaxed">
                {body}
              </Text>
              <HStack gap={3} wrap="wrap" className="mt-2">
                <Button href={action.href} variant="primary" size="lg" label={action.label} />
                <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
              </HStack>
            </VStack>
          </Container>
        </div>
      </div>
    </section>
  )
}

/** The contacts of a SIM card. */
function SimChip({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 104" aria-hidden focusable="false" className={className}>
      <rect width="120" height="104" rx="15" />
      <g>
        <path d="M15 4h22v21H4V15A11 11 0 0 1 15 4Z" />
        <path d="M41 4h38v21l-8 8H49l-8-8Z" />
        <path d="M83 4h22a11 11 0 0 1 11 11v10H83Z" />
        <path d="M4 29h34l8 8v13H4Z" />
        <path d="M82 29h34v21H74V37Z" />
        <path d="M4 54h42v13l-8 8H4Z" />
        <path d="M74 54h42v21H82l-8-8Z" />
        <path d="M50 37h20v30H50Z" />
        <path d="M4 79h33v21H15A11 11 0 0 1 4 89Z" />
        <path d="m41 79 8-8h22l8 8v21H41Z" />
        <path d="M83 79h33v10a11 11 0 0 1-11 11H83Z" />
      </g>
    </svg>
  )
}
