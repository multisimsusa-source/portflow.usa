import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { LostStage } from "@/components/site/forms/lost-stage"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { SiteTheme } from "@/components/site/site-theme"

export const metadata: Metadata = { title: "Page not found" }

/** Any unknown URL: the website's own frame, the 404 key out of the sea of area codes, and two ways back. */
export default function NotFound() {
  return (
    <SiteTheme>
    <VStack minHeight="100dvh">
      <SiteHeader />
      <main id="main" className="flex-1">
        <LostStage kind="missing">
          <VStack gap={6} hAlign="start" className="motion-rise">
            <Heading level={1} className="info-giant info-giant-lost pb-2">
              We couldn&apos;t find that page
            </Heading>
            <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed md:text-xl">
              The link may be broken, or the page may have moved.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button href="/" variant="primary" size="lg" label="Go to the home page" />
              <Button href="/#carriers" variant="secondary" size="lg" label="See carriers and prices" />
            </HStack>
          </VStack>
        </LostStage>
      </main>
      <SiteFooter />
    </VStack>
    </SiteTheme>
  )
}
