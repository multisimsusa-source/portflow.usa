import type { Metadata } from "next"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { redirect } from "next/navigation"

import { AuthHeading } from "@/components/auth/auth-heading"
import { LoginForm } from "@/components/auth/login-form"
import { getSession, homeFor } from "@/lib/auth"

export const metadata: Metadata = { title: "Sign in", robots: { index: false } }

const notices: Record<string, string> = {
  invalid: "That link is not valid. Sign in, or ask for a new link.",
  "invite-expired": "That invitation has expired or was already used. Contact us and we'll send a new one.",
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; link?: string }> }) {
  const [session, { next, link }] = await Promise.all([getSession(), searchParams])
  if (session) redirect(homeFor(session))

  return (
    <>
      <AuthHeading title="Sign in">For dealers, agents and the PortFlow USA team.</AuthHeading>
      <LoginForm next={next} notice={link ? notices[link] : undefined} />
      <VStack className="mt-8 border-t pt-6">
        <Text as="p" type="supporting">
          <Link href="/request-access" type="inherit" weight="medium">
            Become a dealer
          </Link>{" "}
          to request an account.
        </Text>
      </VStack>
    </>
  )
}
