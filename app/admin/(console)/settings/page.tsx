import type { Metadata } from "next"

import { SettingsForm } from "@/components/admin/settings-form"
import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireAdmin } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Settings" }

export default async function SettingsPage() {
  const session = await requireAdmin()
  const supabase = await createClient()
  const { data: s } = await supabase.from("settings").select("whatsapp_number, contact_email, supplier_timeout_minutes, max_order_quantity").single()

  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Settings" />
      <SettingsForm
        values={{
          whatsapp_number: s?.whatsapp_number ?? "",
          contact_email: s?.contact_email ?? "",
          supplier_timeout_minutes: String(s?.supplier_timeout_minutes ?? 5),
          max_order_quantity: s?.max_order_quantity ? String(s.max_order_quantity) : "",
        }}
      />
      <section aria-labelledby="password-heading" className="flex max-w-2xl flex-col gap-4 border-t pt-8">
        <h2 id="password-heading" className="type-title text-lg">
          Your password
        </h2>
        <ChangePasswordForm email={session.email} />
      </section>
    </div>
  )
}
