"use client"

import { AppShell } from "@astryxdesign/core/AppShell"
import { Link } from "@astryxdesign/core/Link"
import { TopNav } from "@astryxdesign/core/TopNav"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"
import { PortalBarEnd, PortalNav } from "@/components/portal/portal-nav"

/** Dealer portal frame: the balance is always in view, New order is always one tap away. */
export function PortalShell({
  businessName,
  balanceCents,
  isPhone = false,
  children,
}: {
  businessName: string
  balanceCents: number
  /** From the request's user agent, so a phone gets the phone bar in the first paint. */
  isPhone?: boolean
  children: React.ReactNode
}) {
  return (
    <AppShell
      height="auto"
      variant="surface"
      mobileNav={{ breakpoint: "md", defaultIsMobile: isPhone }}
      topNav={
        <TopNav
          label="Portal"
          className="mx-auto w-full max-w-7xl px-2 md:px-6"
          heading={
            <Link href="/portal" color="inherit" label="Portal home">
              <Wordmark compact />
            </Link>
          }
          startContent={<PortalNav businessName={businessName} />}
          endContent={<PortalBarEnd balanceCents={balanceCents} />}
        />
      }
    >
      <VStack className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10">{children}</VStack>
    </AppShell>
  )
}
