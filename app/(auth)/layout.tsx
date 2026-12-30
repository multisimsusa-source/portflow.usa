import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { PageCurtain, PageTransition } from "@/components/patterns/page-transition"
import { Wordmark } from "@/components/patterns/wordmark"
import { legalNav } from "@/lib/site"
import { SiteTheme } from "@/components/site/site-theme"
import { AmbientVideo } from "@/components/site/motion/ambient-video"
import { SiteMotion } from "@/components/site/motion/site-motion"

/**
 * Sign-in pages: one task each. From lg up the sea of area codes fills the window and the form
 * stands on a slab cut on the logo's slant; on a phone the sea runs behind the title and the
 * form rises out of it.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteTheme>
    <SiteMotion className="info-auth">
      <noscript>
        <style>{".site-motion [data-hero-title], .site-motion [data-hero-item] { visibility: visible !important; }"}</style>
      </noscript>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <PageCurtain />
      <AmbientVideo name="area-code-sea" isPriority className="info-auth-film" />
      <VStack minHeight="100dvh" className="info-auth-slab px-5 sm:px-8 lg:pr-12 lg:pl-22">
        <HStack as="header" gap={4} hAlign="between" vAlign="center" className="info-auth-bar h-16 sm:h-20">
          <Link href="/" label="PortFlow USA home" color="inherit">
            <Wordmark />
          </Link>
          <HStack gap={3} vAlign="center">
            {/* The full phrase from 640px; on a phone it would wrap beside the wordmark. */}
            <Link href="/" color="secondary" size="sm" label="Back to the website" className="inline-flex min-h-11 items-center whitespace-nowrap hover:text-foreground">
              <span className="sm:hidden">Website</span>
              <span className="max-sm:hidden">Back to the website</span>
            </Link>
          </HStack>
        </HStack>
        <main id="main" tabIndex={-1} className="info-auth-main flex flex-1 justify-center pb-10 outline-none lg:items-center">
          <VStack width="100%" maxWidth="29rem" className="info-auth-column">
            <PageTransition name="curtain">{children}</PageTransition>
          </VStack>
        </main>
        {/* Links are 44px tall already, so wrapped rows need no gap of their own. */}
        <HStack as="footer" gap={5} wrap="wrap" className="gap-y-0 pb-3">
          {legalNav.map((item) => (
            <Link key={item.href} href={item.href} color="secondary" size="sm" className="inline-flex min-h-11 items-center hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </HStack>
      </VStack>
      <p className="info-auth-line">Port numbers by area code, delivered to your portal.</p>
    </SiteMotion>
    </SiteTheme>
  )
}
