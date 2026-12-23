import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { WhatsAppButton } from "@/components/site/whatsapp-button"
import { getContactDetails } from "@/lib/data/public"
import { Photo } from "@/components/site/info/photo"

/**
 * The one way a website page ends: the logo's navy as a panel, cut at the bottom right like the
 * bars of the PF mark, with a title, one line, the emerald action and WhatsApp, and the SIM photo.
 * Every page uses this, so the sign-off is identical everywhere.
 */
export async function ClosingCta({
  title = "Start ordering port numbers",
  body = "Request access today. We review every dealer and reply by email.",
  action = { href: "/request-access", label: "Become a dealer" },
}: {
  title?: string
  body?: string
  /** The panel's one emerald button. Only the Request access page changes it. */
  action?: { href: string; label: string }
}) {
  const contact = await getContactDetails()
  return (
    <section aria-label={title} className="closing-cta motion-reveal mx-auto w-full max-w-6xl px-5 pb-20 md:px-8 md:pb-28">
      <div className="surface-navy cut grid overflow-hidden rounded-2xl lg:grid-cols-12">
        <VStack gap={6} vAlign="center" className="p-8 md:p-12 lg:col-span-7 lg:py-16">
          <Heading level={2} className="heading-section max-w-[16ch]">
            {title}
          </Heading>
          <Text as="p" color="secondary" className="max-w-[40ch] text-lg leading-relaxed">
            {body}
          </Text>
          <HStack gap={3} wrap="wrap" className="mt-2">
            <Button href={action.href} variant="primary" size="lg" label={action.label} />
            <WhatsAppButton number={contact.whatsapp} size="lg" message="Hi, I'd like to order port numbers." />
          </HStack>
        </VStack>
        <Photo
          src="/images/sim-card.jpg"
          alt="A SIM card and its tray beside the edge of a phone"
          sizes="(min-width: 1024px) 40vw, 100vw"
          isCut={false}
          className="min-h-56 rounded-none lg:col-span-5 lg:min-h-full"
        />
      </div>
    </section>
  )
}
