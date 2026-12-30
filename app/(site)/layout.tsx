import { VStack } from "@astryxdesign/core/VStack"

import { PageCurtain } from "@/components/patterns/page-transition"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteMotion } from "@/components/site/motion/site-motion"
import { SmoothScroll } from "@/components/site/motion/smooth-scroll"
import { SiteHeader } from "@/components/site/site-header"
import { SiteTheme } from "@/components/site/site-theme"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteTheme>
    <VStack minHeight="100dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <PageCurtain />
      <main id="main" tabIndex={-1} className="w-full max-w-full flex-1 overflow-x-clip outline-none">
        <noscript>
          <style>{".site-motion [data-hero-title], .site-motion [data-hero-item] { visibility: visible !important; }"}</style>
        </noscript>
        <SiteMotion>{children}</SiteMotion>
      </main>
      <SiteFooter />
      <SmoothScroll />
    </VStack>
    </SiteTheme>
  )
}
