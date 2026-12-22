import type { Metadata } from "next"
import Link from "next/link"

import { ActionButton } from "@/components/admin/action-button"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { approveRequest, declineRequest } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { dateTime } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { whatsappLink } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Access requests" }

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin()
  const decided = (await searchParams).show === "decided"
  const supabase = await createClient()
  let query = supabase.from("access_requests").select("*").order("created_at", { ascending: false }).limit(100)
  query = decided ? query.neq("status", "pending") : query.eq("status", "pending")
  const { data: requests } = await query

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Access requests" description="Dealers who asked for an account on the website. Approving creates the account and emails a set-password link." />
      <nav aria-label="Show" className="flex gap-2">
        {[
          { label: "Waiting", href: "/admin/requests", active: !decided },
          { label: "Decided", href: "/admin/requests?show=decided", active: decided },
        ].map((t) => (
          <Link key={t.label} href={t.href} aria-current={t.active ? "page" : undefined} className={buttonVariants({ variant: t.active ? "secondary" : "ghost", size: "sm" })}>
            {t.label}
          </Link>
        ))}
      </nav>

      {requests?.length ? (
        <ul className="flex flex-col gap-3">
          {requests.map((r) => {
            const wa = whatsappLink(r.phone)
            return (
              <li key={r.id} className="flex flex-col gap-4 rounded-lg border bg-card p-4 md:flex-row md:items-start md:justify-between">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{r.business_name}</h2>
                    {r.status !== "pending" && <StatusTag tone={r.status === "approved" ? "success" : "neutral"}>{r.status === "approved" ? "Approved" : "Declined"}</StatusTag>}
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Contact</dt>
                    <dd>{r.name}</dd>
                    <dt className="text-muted-foreground">Email</dt>
                    <dd className="break-all">
                      <a href={`mailto:${r.email}`} className="text-primary underline-offset-4 hover:underline">
                        {r.email}
                      </a>
                    </dd>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd>
                      {wa ? (
                        <a href={wa} target="_blank" rel="noopener noreferrer" className="num text-primary underline-offset-4 hover:underline">
                          {r.phone}
                        </a>
                      ) : (
                        r.phone
                      )}
                    </dd>
                    <dt className="text-muted-foreground">Carriers</dt>
                    <dd>{r.carriers || "Not given"}</dd>
                    {r.message && (
                      <>
                        <dt className="text-muted-foreground">Message</dt>
                        <dd className="whitespace-pre-line">{r.message}</dd>
                      </>
                    )}
                  </dl>
                  <p className="text-xs text-muted-foreground">
                    Sent {dateTime(r.created_at)}
                    {r.decided_at && `, decided ${dateTime(r.decided_at)}`}
                  </p>
                </div>
                {r.status === "pending" ? (
                  <div className="flex shrink-0 gap-2">
                    <ActionButton
                      variant="default"
                      action={approveRequest.bind(null, r.id)}
                      confirm={{
                        title: `Approve ${r.business_name}?`,
                        description: `This creates a dealer account for ${r.email} and emails a link to set a password. Set any special prices on the dealer page afterwards.`,
                        action: "Approve and send invite",
                      }}
                    >
                      Approve
                    </ActionButton>
                    <ActionButton
                      action={declineRequest.bind(null, r.id)}
                      confirm={{ title: `Decline ${r.business_name}?`, description: "No account is created and no email is sent.", action: "Decline", destructive: true }}
                    >
                      Decline
                    </ActionButton>
                  </div>
                ) : (
                  r.dealer_id && (
                    <Link href={`/admin/dealers/${r.dealer_id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0")}>
                      Open dealer
                    </Link>
                  )
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <Empty className="rounded-lg border bg-card">
          <EmptyHeader>
            <EmptyTitle>{decided ? "No decided requests" : "No requests waiting"}</EmptyTitle>
            <EmptyDescription>New requests from the website appear here, and you get an email for each one.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
