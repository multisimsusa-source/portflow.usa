import type { Metadata } from "next"

import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AgentForm } from "@/components/admin/agent-form"
import { ActionButton } from "@/components/patterns/action-button"
import { PageHeader } from "@/components/patterns/page-header"
import { ActiveTag } from "@/components/patterns/status-tag"
import { sendSignInLink, setAccountActive } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { date } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Agents" }

export default async function AgentsPage() {
  await requireAdmin()
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, active, created_at")
    .eq("role", "agent")
    .order("full_name")
  const agents = data ?? []

  return (
    <VStack gap={8}>
      <PageHeader
        title="Agents"
        description="Agents fill orders from the queue. They can't see dealers, wallets, prices or settings."
      />

      <VStack as="section" aria-label="Agent accounts" gap={4}>
        {agents.length ? (
          <Card padding={0}>
            <VStack as="ul" className="divide-y">
              {agents.map((a) => (
                <VStack
                  as="li"
                  key={a.id}
                  gap={3}
                  paddingInline={5}
                  paddingBlock={4}
                  className="sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Plain text (no Item inset), so the name, the email and the buttons all sit
                      on the card's 20px content line. */}
                  <VStack gap={1} className="min-w-0">
                    <HStack gap={2} align="center" wrap="wrap">
                      <Text weight="semibold">{a.full_name}</Text>
                      <ActiveTag isActive={a.active} />
                    </HStack>
                    <Text type="supporting" className="wrap-anywhere">
                      {a.email}, added {date(a.created_at)}
                    </Text>
                  </VStack>
                  <HStack gap={2} wrap="wrap">
                    <ActionButton
                      label="Send set-password link"
                      action={sendSignInLink.bind(null, a.id)}
                      confirm={{
                        title: `Send ${a.full_name} a set-password link?`,
                        description: `${a.email} receives a link to set a new password. Their current password keeps working until they set a new one. The link expires in 1 hour.`,
                        action: "Send link",
                      }}
                    />
                    {a.active ? (
                      <ActionButton
                        label="Switch off"
                        action={setAccountActive.bind(null, a.id, false)}
                        confirm={{
                          title: `Switch off ${a.full_name}?`,
                          description:
                            "The agent is signed out within the hour and can't open the queue. You can switch the account back on at any time.",
                          action: "Switch off",
                          destructive: true,
                        }}
                      />
                    ) : (
                      <ActionButton
                        label="Switch on"
                        action={setAccountActive.bind(null, a.id, true)}
                      />
                    )}
                  </HStack>
                </VStack>
              ))}
            </VStack>
          </Card>
        ) : (
          <Card>
            <EmptyState
              title="No agents yet"
              description="Invited agents get an email to set a password. They see only the queue."
              headingLevel={2}
            />
          </Card>
        )}
      </VStack>

      <section aria-labelledby="invite-heading">
        <Card>
          <VStack gap={4}>
            <Heading level={3} accessibilityLevel={2} id="invite-heading">
              Invite an agent
            </Heading>
            <AgentForm />
          </VStack>
        </Card>
      </section>
    </VStack>
  )
}
