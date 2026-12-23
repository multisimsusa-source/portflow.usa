import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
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
        description="Dealers who asked for an account on the website. Approving creates the account and emails a set-password link."
      />
      <LinkTabs
        label="Show"
        value={decided ? "decided" : "waiting"}
        tabs={[
          { value: "waiting", label: "Waiting", href: "/admin/requests" },
          {
            value: "decided",
            label: "Decided",
            href: "/admin/requests?show=decided",
          },
        ]}
      />

      {requests?.length ? (
        <VStack as="ul" gap={3}>
          {requests.map((r) => {
            const wa = whatsappLink(r.phone)
            return (
              <VStack as="li" key={r.id}>
                <Card padding={4}>
                  <VStack
                    gap={4}
                    className="md:flex-row md:items-start md:justify-between"
                  >
                    <VStack gap={2}>
                      <HStack gap={2} align="center" wrap="wrap">
                        <Heading level={3} accessibilityLevel={2}>
                          {r.business_name}
                        </Heading>
                        {r.status !== "pending" && (
                          <StatusTag
                            tone={
                              r.status === "approved" ? "success" : "neutral"
                            }
                          >
                            {r.status === "approved" ? "Approved" : "Declined"}
                          </StatusTag>
                        )}
                      </HStack>
                      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                        <dt>
                          <Text type="inherit" color="secondary">
                            Contact
                          </Text>
                        </dt>
                        <dd>{r.name}</dd>
                        <dt>
                          <Text type="inherit" color="secondary">
                            Email
                          </Text>
                        </dt>
                        <dd className="break-all">
                          <Link href={`mailto:${r.email}`} type="inherit">
                            {r.email}
                          </Link>
                        </dd>
                        <dt>
                          <Text type="inherit" color="secondary">
                            Phone
                          </Text>
                        </dt>
                        <dd className="num">
                          {wa ? (
                            <Link
                              href={wa}
                              target="_blank"
                              rel="noopener noreferrer"
                              type="inherit"
                            >
                              {r.phone}
                            </Link>
                          ) : (
                            r.phone
                          )}
                        </dd>
                        <dt>
                          <Text type="inherit" color="secondary">
                            Carriers
                          </Text>
                        </dt>
                        <dd>{r.carriers || "Not given"}</dd>
                        {r.message && (
                          <>
                            <dt>
                              <Text type="inherit" color="secondary">
                                Message
                              </Text>
                            </dt>
                            <dd className="whitespace-pre-line">{r.message}</dd>
                          </>
                        )}
                      </dl>
                      <Text type="supporting" size="sm" as="p">
                        Sent {dateTime(r.created_at)}
                        {r.decided_at && `, decided ${dateTime(r.decided_at)}`}
                      </Text>
                    </VStack>
                    {r.status === "pending" ? (
                      <HStack gap={2}>
                        <ActionButton
                          variant="primary"
                          label="Approve"
                          action={approveRequest.bind(null, r.id)}
                          confirm={{
                            title: `Approve ${r.business_name}?`,
                            description: `This creates a dealer account for ${r.email} and emails a link to set a password. Set any special prices on the dealer page afterwards.`,
                            action: "Approve and send invite",
                          }}
                        />
                        <ActionButton
                          label="Decline"
                          action={declineRequest.bind(null, r.id)}
                          confirm={{
                            title: `Decline ${r.business_name}?`,
                            description:
                              "No account is created and no email is sent.",
                            action: "Decline",
                            destructive: true,
                          }}
                        />
                      </HStack>
                    ) : (
                      r.dealer_id && (
                        <Button
                          href={`/admin/dealers/${r.dealer_id}`}
                          variant="secondary"
                          label="Open dealer"
                        />
                      )
                    )}
                  </VStack>
                </Card>
              </VStack>
            )
          })}
        </VStack>
      ) : (
        <Card>
          <EmptyState
            title={decided ? "No decided requests" : "No requests waiting"}
            description={
              decided
                ? "Requests you approve or decline move here, so you can look back at who asked and when."
                : "Dealers ask for an account on the website's Request access page. Each request lands here and in your email."
            }
          />
        </Card>
      )}
    </VStack>
  )
}
