import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"

/** Sign-in pages: one task each, nothing else on screen. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <VStack minHeight="100dvh">
      <HStack as="header" gap={4} hAlign="between" vAlign="center" className="mx-auto h-16 w-full max-w-6xl px-4 sm:px-6">
        <Link href="/" label="Portflow USA home" color="inherit">
          <Wordmark />
        </Link>
        <Link href="/" color="secondary" size="sm" className="hover:text-foreground">
          Back to the website
        </Link>
      </HStack>
      <main id="main" className="flex flex-1 justify-center px-4 pt-10 pb-16 sm:items-center sm:pt-0 sm:pb-24">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </VStack>
  )
}
