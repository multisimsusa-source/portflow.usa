import type { Metadata } from "next"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/admin/back-link"
import { CarrierForm } from "@/components/admin/carrier-form"
import { PageHeader } from "@/components/patterns/page-header"
import { saveCarrier } from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New carrier" }

export default async function NewCarrierPage() {
  await requireAdmin()
  return (
    <VStack gap={6}>
      <BackLink href="/admin/carriers">Carriers</BackLink>
      <PageHeader
        title="New carrier"
        description="It stays switched off until you switch it on. You can add the logo after saving."
      />
      <CarrierForm
        action={saveCarrier.bind(null, null)}
        submitLabel="Save carrier"
      />
    </VStack>
  )
}
