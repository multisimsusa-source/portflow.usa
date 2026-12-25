import type { Metadata } from "next"
import { Text } from "@astryxdesign/core/Text"
import { redirect } from "next/navigation"

import { AuthHeading } from "@/components/auth/auth-heading"
import { SetPasswordForm } from "@/components/auth/set-password-form"
import { getSession } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Choose a password", robots: { index: false } }

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [session, { welcome }] = await Promise.all([getSession(), searchParams])
  if (!session) redirect("/login?link=invalid")
  // Supabase changes the owner's password only after the authenticator code (aal2): ask for it
  // first, then come back here.
  if (session.role === "admin" && !session.verified) {
    const { data } = await (await createClient()).auth.mfa.listFactors()
    if (data?.totp.length) redirect("/admin/verify?next=/set-password")
  }

  return (
    <>
      <AuthHeading title={welcome ? `Welcome, ${session.fullName.split(" ")[0]}` : "Choose a new password"}>
        {welcome ? "Choose a password for " : "For "}
        <Text weight="semibold" color="primary">
          {session.email}
        </Text>.
      </AuthHeading>
      <SetPasswordForm email={session.email} />
    </>
  )
}
