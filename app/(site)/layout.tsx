import { VStack } from "@astryxdesign/core/VStack"

import { SiteFooter } from "@/components/site/site-footer"
import { ScrollReveal } from "@/components/site/scroll-reveal"
import { SiteHeader } from "@/components/site/site-header"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <VStack minHeight="100dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <ScrollReveal />
    </VStack>
  )
}
