import type { Metadata } from "next"

import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Item } from "@astryxdesign/core/Item"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AgentForm } from "@/components/admin/agent-form"
import { ActionButton } from "@/components/patterns/action-button"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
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

      <VStack as="section" aria-labelledby="team-heading" gap={4}>
        <Heading level={2} id="team-heading">
          Your agents
        </Heading>
        {agents.length ? (
          <Card padding={0}>
            <VStack as="ul" className="divide-y">
              {agents.map((a) => (
                <VStack
                  as="li"
                  key={a.id}
                  gap={3}
                  paddingInline={4}
                  paddingBlock={3}
                  className="sm:flex-row sm:items-center sm:justify-between"
                >
                  <Item
                    label={
                      <HStack gap={2} align="center" wrap="wrap">
                        <Text type="inherit" weight="semibold">
                          {a.full_name}
                        </Text>
                        {a.active ? (
                          <StatusTag tone="success">Active</StatusTag>
                        ) : (
                          <StatusTag tone="neutral">Switched off</StatusTag>
                        )}
                      </HStack>
                    }
                    description={`${a.email}, added ${date(a.created_at)}`}
                    descriptionLines={1}
                  />
                  <HStack gap={2} wrap="wrap">
                    <ActionButton
                      label="Send sign-in link"
                      action={sendSignInLink.bind(null, a.id)}
                    />
                    {a.active ? (
                      <ActionButton
                        label="Switch off"
                        action={setAccountActive.bind(null, a.id, false)}
                        confirm={{
                          title: `Switch off ${a.full_name}?`,
                          description:
                            "They are signed out and can no longer open the queue. You can switch them back on at any time.",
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
              description="Invite one below: they get an email to set a password, then see only the queue. Until then, the queue is yours to fill."
              headingLevel={3}
            />
          </Card>
        )}
      </VStack>

      <section aria-labelledby="invite-heading">
        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={2} id="invite-heading">
              Invite an agent
            </Heading>
            <AgentForm />
          </VStack>
        </Card>
      </section>
    </VStack>
  )
}
