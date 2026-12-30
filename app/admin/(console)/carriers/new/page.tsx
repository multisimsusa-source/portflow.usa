import type { Metadata } from "next"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierForm } from "@/components/admin/carrier-form"
import { PageHeader } from "@/components/patterns/page-header"
import { SettingsSection } from "@/components/patterns/settings-section"
import { saveCarrier } from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New carrier" }

export default async function NewCarrierPage() {
  await requireAdmin()
  return (
    <VStack gap={8}>
      <PageHeader
        breadcrumbs={[
          { href: "/admin/carriers", label: "Carriers" },
          { label: "New carrier" },
        ]}
        title="New carrier"
        description="New carriers stay hidden from dealers and the website until you switch them on. Add the logo after saving."
      />
      <SettingsSection
        id="details-heading"
        layout="stack"
        title="Details"
        description="What dealers order and what the website lists. The web address is made from the name if you leave it empty."
      >
        <CarrierForm
          action={saveCarrier.bind(null, null)}
          submitLabel="Save carrier"
        />
      </SettingsSection>
    </VStack>
  )
}
