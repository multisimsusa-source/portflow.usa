import type { Metadata } from "next"
import { Divider } from "@astryxdesign/core/Divider"
import { Heading } from "@astryxdesign/core/Heading"
import { VStack } from "@astryxdesign/core/VStack"

import { SettingsForm } from "@/components/admin/settings-form"
import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const session = await requireAdmin()
  const supabase = await createClient()
  const { data: s } = await supabase
    .from("settings")
    .select(
      "whatsapp_number, contact_email, supplier_timeout_minutes, max_order_quantity"
    )
    .single()

  return (
    <VStack gap={8}>
      <PageHeader title="Settings" />
      <SettingsForm
        values={{
          whatsapp_number: s?.whatsapp_number ?? "",
          contact_email: s?.contact_email ?? "",
          supplier_timeout_minutes: String(s?.supplier_timeout_minutes ?? 5),
          max_order_quantity: s?.max_order_quantity
            ? String(s.max_order_quantity)
            : "",
        }}
      />
      <Divider />
      <section aria-labelledby="password-heading" className="max-w-2xl">
        <VStack gap={4}>
          <Heading level={2} id="password-heading">
            Your password
          </Heading>
          <ChangePasswordForm email={session.email} />
        </VStack>
      </section>
    </VStack>
  )
}
