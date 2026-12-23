import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { VStack } from "@astryxdesign/core/VStack"

import { PageIntro } from "@/components/site/page-intro"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

export const metadata: Metadata = { title: "Page not found" }

/** Any unknown URL: the website's own frame, a plain sentence, and two ways back. */
export default function NotFound() {
  return (
    <VStack minHeight="100dvh">
      <SiteHeader />
      <main id="main" className="flex-1">
        <PageIntro
          className="border-b-0"
          title="We couldn't find that page"
          lead="The link may be broken, or the page may have moved."
        >
          <Button
            href="/"
            variant="primary"
            size="lg"
            label="Go to the home page"
          />
          <Button
            href="/#carriers"
            variant="secondary"
            size="lg"
            label="See carriers and prices"
          />
        </PageIntro>
      </main>
      <SiteFooter />
    </VStack>
  )
}
