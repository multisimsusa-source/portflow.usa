import type { Metadata } from "next"
import { VStack } from "@astryxdesign/core/VStack"

import { DealerForm } from "@/components/admin/dealer-form"
import { PageHeader } from "@/components/patterns/page-header"
import { SettingsSection } from "@/components/patterns/settings-section"
import { createDealer } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New dealer" }

export default async function NewDealerPage() {
  await requireAdmin()
  return (
    <VStack gap={8}>
      <PageHeader
        breadcrumbs={[
          { href: "/admin/dealers", label: "Dealers" },
          { label: "New dealer" },
        ]}
        title="New dealer"
        description="Creates the dealer account and emails a set-password link. Add funds and prices afterwards."
      />
      <SettingsSection
        id="business-heading"
        layout="stack"
        title="Business and contact"
        description="The email is for sign-in and can't be changed later. The private note is visible only to you."
      >
        <DealerForm
          action={createDealer}
          submitLabel="Create and send invite"
          withEmail
        />
      </SettingsSection>
    </VStack>
  )
}
