import type { Metadata } from "next"

import { AdminShell } from "@/components/admin/admin-shell"
import { requireStaff } from "@/lib/auth"
import { getQueue } from "@/lib/data/console"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: { default: "Console", template: "%s | PortFlow USA console" },
  robots: { index: false },
}

export default async function ConsoleLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireStaff()
  const owner = session.role === "admin"
  const supabase = await createClient()
  const [queue, requests] = await Promise.all([
    getQueue(),
    owner
      ? supabase
          .from("access_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending")
      : null,
  ])

  return (
    <AdminShell
      owner={owner}
      name={session.fullName}
      counts={{ queue: queue.waiting, queueOrders: queue.orders.length, requests: requests?.count ?? 0 }}
    >
      {children}
    </AdminShell>
  )
}
