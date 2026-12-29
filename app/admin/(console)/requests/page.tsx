import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { LinkTabs } from "@/components/patterns/link-tabs"
import { ActionButton } from "@/components/patterns/action-button"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { approveRequest, declineRequest } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { dateTime } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { whatsappLink } from "@/lib/site"

export const metadata: Metadata = { title: "Access requests" }

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>
}) {
  await requireAdmin()
  const decided = (await searchParams).show === "decided"
  const supabase = await createClient()
  let query = supabase
    .from("access_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100)
  query = decided
    ? query.neq("status", "pending")
    : query.eq("status", "pending")
  const { data: requests } = await query

  return (
    <VStack gap={6}>
      <PageHeader
        title="Access requests"
        description="Requests from the website. Approving one creates the dealer account and emails a set-password link."
      />
      <LinkTabs
        label="Show"
        value={decided ? "decided" : "pending"}
        hasDivider
        tabs={[
          { value: "pending", label: "Pending", href: "/admin/requests" },
          {
            value: "decided",
            label: "Decided",
            href: "/admin/requests?show=decided",
          },
        ]}
      />

      {requests?.length ? (
        // One card of rows, like every other console list: the business and its status, then
        // contact details on one wrapping line, any message, when it came in, and the decision
        // on the end (under the details on phones).
        <Card padding={0}>
          <VStack as="ul" gap={0} className="divide-y">
            {requests.map((r) => {
              const wa = whatsappLink(r.phone)
              return (
                <VStack
                  as="li"
                  key={r.id}
                  gap={3}
                  className="px-5 py-4 md:flex-row md:items-start md:justify-between md:gap-6"
                >
                  <VStack gap={1} className="min-w-0">
                    <HStack gap={2} align="center" wrap="wrap">
                      <Text weight="semibold" as="h2">
                        {r.business_name}
                      </Text>
                      {r.status !== "pending" && (
                        <StatusTag tone={r.status === "approved" ? "success" : "neutral"}>
                          {r.status === "approved" ? "Approved" : "Declined"}
                        </StatusTag>
                      )}
                    </HStack>
                    <Text type="supporting" as="p" className="wrap-anywhere">
                      {r.name},{" "}
                      <Link href={`mailto:${r.email}`} type="inherit">
                        {r.email}
                      </Link>
                      ,{" "}
                      <Text type="inherit" className="num whitespace-nowrap">
                        {wa ? (
                          <Link href={wa} target="_blank" rel="noopener noreferrer" type="inherit">
                            {r.phone}
                          </Link>
                        ) : (
                          r.phone
                        )}
                      </Text>
                      . Carriers: {r.carriers || "not given"}.
                    </Text>
                    {r.message && (
                      <Text as="p" className="max-w-measure-body whitespace-pre-line">
                        {r.message}
                      </Text>
                    )}
                    <Text type="supporting" size="sm" as="p">
                      Received {dateTime(r.created_at)}
                      {r.decided_at && `, decided ${dateTime(r.decided_at)}`}
                    </Text>
                  </VStack>
                  {r.status === "pending" ? (
                    <HStack gap={2} className="shrink-0">
                      <ActionButton
                        variant="primary"
                        label="Approve"
                        action={approveRequest.bind(null, r.id)}
                        confirm={{
                          title: `Approve ${r.business_name}?`,
                          description: `This creates a dealer account for ${r.email} and emails a set-password link. Set dealer prices afterwards on the dealer page.`,
                          action: "Approve and send invite",
                        }}
                      />
                      <ActionButton
                        label="Decline"
                        action={declineRequest.bind(null, r.id)}
                        confirm={{
                          title: `Decline ${r.business_name}?`,
                          description: "No account is created and no email is sent.",
                          action: "Decline",
                          destructive: true,
                        }}
                      />
                    </HStack>
                  ) : (
                    r.dealer_id && (
                      <HStack className="shrink-0">
                        <Button href={`/admin/dealers/${r.dealer_id}`} variant="secondary" label="Open dealer" />
                      </HStack>
                    )
                  )}
                </VStack>
              )
            })}
          </VStack>
        </Card>
      ) : (
        <Card>
          <EmptyState
            title={decided ? "No decided requests" : "No pending requests"}
            description={
              decided
                ? "Approved and declined requests appear here."
                : "Requests from the website's Request access page appear here. You also get an email for each one."
            }
          />
        </Card>
      )}
    </VStack>
  )
}
