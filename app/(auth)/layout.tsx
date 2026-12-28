import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { BrandMark, Wordmark } from "@/components/patterns/wordmark"
import { Text } from "@astryxdesign/core/Text"
import { legalNav } from "@/lib/site"
import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { SiteMotion } from "@/components/site/motion/site-motion"

/**
 * Sign-in pages: one task each. From lg up the form sits in a narrow left column and the
 * navy brand panel fills the right; on small screens it is the form alone.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteMotion className="grid min-h-dvh lg:grid-cols-2">
      <noscript>
        <style>{".site-motion [data-hero-title], .site-motion [data-hero-item] { visibility: visible !important; }"}</style>
      </noscript>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <VStack minHeight="100dvh" className="px-5 sm:px-8 lg:px-12">
        <HStack as="header" gap={4} hAlign="between" vAlign="center" className="h-16 sm:h-20">
          <Link href="/" label="PortFlow USA home" color="inherit">
            <Wordmark />
          </Link>
          <HStack gap={3} vAlign="center">
            {/* The full phrase from 640px; on a phone it would wrap beside the wordmark. */}
            <Link href="/" color="secondary" size="sm" label="Back to the website" className="inline-flex min-h-11 items-center whitespace-nowrap hover:text-foreground">
              <span className="sm:hidden">Website</span>
              <span className="max-sm:hidden">Back to the website</span>
            </Link>
            <ThemeToggle />
          </HStack>
        </HStack>
        <main id="main" tabIndex={-1} data-hero-item className="outline-none flex flex-1 justify-center pt-10 pb-16 sm:items-center sm:pt-0 sm:pb-20">
          <VStack width="100%" maxWidth="24rem">
            {children}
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
      {/* The brand's own ground: the logo's navy, cut like its bars, with the mark large and one line. */}
      <VStack className="hidden p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <VStack hAlign="start" className="surface-navy cut size-full justify-between rounded-2xl p-12 xl:p-16">
          <div data-hero-item>
            <BrandMark className="h-auto w-40 xl:w-48" />
          </div>
          <Text as="p" className="heading-section max-w-measure-title">
            Port numbers by area code, delivered to your portal.
          </Text>
        </VStack>
      </VStack>
    </SiteMotion>
  )
}
