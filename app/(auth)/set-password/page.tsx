import type { Metadata } from "next"
import { Text } from "@astryxdesign/core/Text"
import { redirect } from "next/navigation"

import { AuthHeading } from "@/components/auth/auth-heading"
import { SetPasswordForm } from "@/components/auth/set-password-form"
import { getSession } from "@/lib/auth"

export const metadata: Metadata = { title: "Choose a password", robots: { index: false } }

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const [session, { welcome }] = await Promise.all([getSession(), searchParams])
  if (!session) redirect("/login?link=invalid")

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
