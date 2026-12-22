import Image from "next/image"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"
import { legalNav } from "@/lib/site"

/**
 * Sign-in pages: one task each. From lg up the form sits in a narrow left column and a
 * calm photo fills the right; on small screens it is the form alone.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <VStack minHeight="100dvh" className="px-5 sm:px-8 lg:px-12">
        <HStack as="header" gap={4} hAlign="between" vAlign="center" className="h-16 sm:h-20">
          <Link href="/" label="Portflow USA home" color="inherit">
            <Wordmark />
          </Link>
          <Link href="/" color="secondary" size="sm" className="hover:text-foreground">
            Back to the website
          </Link>
        </HStack>
        <main id="main" className="motion-rise flex flex-1 justify-center pt-10 pb-16 sm:items-center sm:pt-0 sm:pb-20">
          <div className="w-full max-w-sm">{children}</div>
        </main>
        <HStack as="footer" gap={5} wrap="wrap" className="pb-6">
          {legalNav.map((item) => (
            <Link key={item.href} href={item.href} color="secondary" size="sm" className="hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </HStack>
      </VStack>
      <div className="hidden p-4 lg:sticky lg:top-0 lg:block lg:h-dvh">
        <div className="relative size-full overflow-hidden rounded-2xl bg-muted">
          <Image
            src="/images/desk.jpg"
            alt="A laptop, a phone and a notepad on a desk"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  )
}
