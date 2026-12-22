import type { Metadata } from "next"

import { ActionButton } from "@/components/admin/action-button"
import { AgentForm } from "@/components/admin/agent-form"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { sendSignInLink, setAccountActive } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { date } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Agents" }

export default async function AgentsPage() {
  await requireAdmin()
  const supabase = await createClient()
  const { data } = await supabase.from("profiles").select("id, full_name, email, active, created_at").eq("role", "agent").order("full_name")
  const agents = data ?? []

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Agents" description="Agents fill orders from the queue. They can't see dealers, wallets, prices or settings." />

      <section aria-labelledby="invite-heading" className="flex flex-col gap-4 rounded-lg border bg-card p-5">
        <h2 id="invite-heading" className="type-title text-lg">
          Invite an agent
        </h2>
        <AgentForm />
      </section>

      {agents.length ? (
        <ul className="divide-y rounded-lg border bg-card">
          {agents.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{a.full_name}</span>
                  {a.active ? <StatusTag tone="success">Active</StatusTag> : <StatusTag tone="neutral">Switched off</StatusTag>}
                </div>
                <span className="truncate text-sm text-muted-foreground">
                  {a.email}, added {date(a.created_at)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton action={sendSignInLink.bind(null, a.id)} size="sm">
                  Send sign-in link
                </ActionButton>
                {a.active ? (
                  <ActionButton
                    action={setAccountActive.bind(null, a.id, false)}
                    size="sm"
                    confirm={{
                      title: `Switch off ${a.full_name}?`,
                      description: "They are signed out and can no longer open the queue. You can switch them back on at any time.",
                      action: "Switch off",
                      destructive: true,
                    }}
                  >
                    Switch off
                  </ActionButton>
                ) : (
                  <ActionButton action={setAccountActive.bind(null, a.id, true)} size="sm">
                    Switch on
                  </ActionButton>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No agents yet</EmptyTitle>
            <EmptyDescription>Until you invite one, the queue is yours to fill.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
