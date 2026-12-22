import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthHeading } from "@/components/auth/auth-heading"
import { VerifyCode } from "@/components/auth/verify-code"
import { Button } from "@/components/ui/button"
import { getSession, homeFor } from "@/lib/auth"
import { signOut } from "@/lib/actions/auth"

export const metadata: Metadata = { title: "Two-step sign-in", robots: { index: false } }

export default async function VerifyPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "admin" || session.verified) redirect(session.role === "admin" ? "/admin" : homeFor(session))

  return (
    <>
      <AuthHeading title="Two-step sign-in">
        The owner account moves money and sets prices, so it needs a code from your phone as well as your password.
      </AuthHeading>
      <VerifyCode />
      <form action={signOut} className="mt-8">
        <Button type="submit" variant="link" className="h-auto px-0">
          Sign out
        </Button>
      </form>
    </>
  )
}
