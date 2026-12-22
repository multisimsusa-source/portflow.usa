import { requireDealer } from "@/lib/auth"

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  await requireDealer()
  return children
}
