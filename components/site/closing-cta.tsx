import Image from "next/image"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"

/**
 * The one way a website page ends: a quiet panel with a title, one line, Become a dealer and
 * WhatsApp, and the SIM photo. Every page uses this, so the sign-off is identical everywhere.
 */
export async function ClosingCta({
  title = "Start ordering port numbers",
  body = "Request access today. We review every dealer and reply by email.",
}: {
  title?: string
  body?: string
}) {
  const contact = await getContactDetails()
  return (
    <section aria-label={title} className="motion-reveal mx-auto w-full max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
      <div className="grid overflow-hidden rounded-2xl border bg-canvas lg:grid-cols-2">
        <VStack gap={6} vAlign="center" className="p-8 md:p-12">
          <Heading level={2} className="heading-section max-w-[16ch]">
            {title}
          </Heading>
          <Text as="p" color="secondary" className="max-w-[40ch] text-lg leading-relaxed">
            {body}
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button href="/request-access" variant="primary" size="lg" label="Become a dealer" />
            <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
          </HStack>
        </VStack>
        <div className="relative min-h-64 bg-muted">
          <Image
            src="/images/sim-card.jpg"
            alt="A SIM card and its tray beside the edge of a phone"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
