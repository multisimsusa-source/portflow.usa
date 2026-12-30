import type { Metadata } from "next"
import { VStack } from "@astryxdesign/core/VStack"

import { Authenticators } from "@/components/admin/authenticators"
import { SettingsForm } from "@/components/admin/settings-form"
import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { SettingsSection } from "@/components/patterns/settings-section"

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
  const { data: mfa } = await supabase.auth.mfa.listFactors()
  const factors = (mfa?.totp ?? []).map((f) => ({
    id: f.id,
    addedAt: f.created_at,
  }))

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
      <div className="grid items-start gap-5 xl:grid-cols-12">
        <SettingsSection
          id="password-heading"
          title="Password"
          layout="stack"
          className="xl:col-span-5"
          description="For the owner account. To reset a forgotten password, sign out and choose Reset password on the sign-in page."
        >
          <ChangePasswordForm email={session.email} />
        </SettingsSection>
        <SettingsSection
          id="two-step-heading"
          title="Two-step sign-in"
          layout="stack"
          className="xl:col-span-7"
          description="Codes from any of these apps sign in the owner account. Add a second phone so losing one doesn't lock you out."
        >
          <Authenticators factors={factors} />
        </SettingsSection>
      </div>
    </VStack>
  )
}
