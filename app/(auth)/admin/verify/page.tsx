import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"

import { AuthHeading } from "@/components/auth/auth-heading"
import { VerifyCode } from "@/components/auth/verify-code"
import { getSession, homeFor } from "@/lib/auth"
import { signOut } from "@/lib/actions/auth"

export const metadata: Metadata = { title: "Two-step sign-in", robots: { index: false } }

/** Where the owner may be sent back to after the code: the console, or choosing a new password. */
const nextOf = (next: unknown) =>
  next === "/set-password" || (typeof next === "string" && /^\/admin(\/[\w/-]*)?$/.test(next) && next !== "/admin/verify")
    ? next
    : "/admin"

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [session, sp] = await Promise.all([getSession(), searchParams])
  if (!session) redirect("/login")
  const next = nextOf(sp.next)
  if (session.role !== "admin" || session.verified) redirect(session.role === "admin" ? next : homeFor(session))

  return (
    <>
      <AuthHeading title="Two-step sign-in">
        The owner account needs a code from your authenticator app as well as your password.
      </AuthHeading>
      <VerifyCode next={next} />
      <form action={signOut} className="mt-8">
        <Button type="submit" variant="ghost" label="Sign out" />
      </form>
    </>
  )
}
