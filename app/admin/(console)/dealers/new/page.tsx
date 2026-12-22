import type { Metadata } from "next"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/admin/back-link"
import { DealerForm } from "@/components/admin/dealer-form"
import { PageHeader } from "@/components/patterns/page-header"
import { createDealer } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New dealer" }

export default async function NewDealerPage() {
  await requireAdmin()
  return (
    <VStack gap={6}>
      <BackLink href="/admin/dealers">Dealers</BackLink>
      <PageHeader
        title="New dealer"
        description="Creates the account and emails a link to set a password. Add funds and special prices after."
      />
      <DealerForm
        action={createDealer}
        submitLabel="Create and send invite"
        withEmail
      />
    </VStack>
  )
}
