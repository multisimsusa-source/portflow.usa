import type { Metadata } from "next"
import { headers } from "next/headers"
import { userAgent } from "next/server"

import { PortalShell } from "@/components/portal/portal-shell"
import { requireDealer } from "@/lib/auth"
import { getDealer, getWaiting } from "@/lib/data/portal"

export const metadata: Metadata = { title: { default: "Dealer portal", template: "%s | PortFlow USA portal" }, robots: { index: false } }

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await requireDealer()
  const [dealer, waiting, { device }] = await Promise.all([
    getDealer(session.id),
    getWaiting(),
    headers().then((h) => userAgent({ headers: h })),
  ])
  return (
    <PortalShell
      businessName={dealer.businessName}
      fullName={session.fullName}
      balanceCents={dealer.balanceCents}
      waiting={waiting}
      isPhone={device.type === "mobile"}
    >
      {children}
    </PortalShell>
  )
}
