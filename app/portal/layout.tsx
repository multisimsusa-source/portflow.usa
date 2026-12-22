import type { Metadata } from "next"

import { PortalShell } from "@/components/portal/portal-shell"
import { requireDealer } from "@/lib/auth"
import { getDealer } from "@/lib/data/portal"

export const metadata: Metadata = { title: { default: "Dealer portal", template: "%s | Portflow portal" }, robots: { index: false } }

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await requireDealer()
  const dealer = await getDealer(session.id)
  return (
    <PortalShell businessName={dealer.businessName} balanceCents={dealer.balanceCents}>
      {children}
    </PortalShell>
  )
}
