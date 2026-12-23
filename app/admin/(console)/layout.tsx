import type { Metadata } from "next"

import { AdminShell } from "@/components/admin/admin-shell"
import { requireStaff } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = {
  title: { default: "Console", template: "%s | Portflow console" },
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
  const [{ data: queue }, requests] = await Promise.all([
    supabase.rpc("staff_queue"),
    owner
      ? supabase
          .from("access_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending")
      : null,
  ])
  const waiting = (queue ?? []).reduce(
    (n, o) => n + o.quantity - o.delivered_count - (o.refunded_count ?? 0),
    0
  )

  return (
    <AdminShell
      owner={owner}
      name={session.fullName}
      counts={{ queue: waiting, queueOrders: queue?.length ?? 0, requests: requests?.count ?? 0 }}
    >
      {children}
    </AdminShell>
  )
}
