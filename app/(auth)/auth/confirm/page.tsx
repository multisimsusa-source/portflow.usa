import type { Metadata } from "next"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { redirect } from "next/navigation"

import { AuthHeading } from "@/components/auth/auth-heading"
import { SubmitButton } from "@/components/patterns/submit-button"
import { confirmLink } from "@/lib/actions/auth"

export const metadata: Metadata = { title: "Continue", robots: { index: false }, referrer: "no-referrer" }

/**
 * Landing point for invite and password reset links. Opening the link does nothing by itself:
 * email scanners and cross-site requests that only fetch it cannot spend the one-time token or
 * sign anyone in. Pressing Continue posts it to `confirmLink`, which verifies it.
 */
export default async function ConfirmLinkPage({ searchParams }: { searchParams: Promise<{ token_hash?: string; type?: string }> }) {
  const { token_hash: tokenHash, type } = await searchParams
  if (!tokenHash || (type !== "invite" && type !== "recovery")) redirect("/login?link=invalid")

  const invite = type === "invite"
  return (
    <>
      <AuthHeading title={invite ? "Welcome to PortFlow USA" : "Reset your password"}>
        {invite ? "Continue to choose a password for your account." : "Continue to choose a new password."}
      </AuthHeading>
      <form action={confirmLink}>
        <VStack gap={6}>
          <input type="hidden" name="token_hash" value={tokenHash} />
          <input type="hidden" name="type" value={type} />
          <SubmitButton size="lg" width="100%" pendingLabel="Checking the link">
            Continue
          </SubmitButton>
          <Text as="p" type="supporting">
            The link works once. If you did not ask for it, close this page.
          </Text>
        </VStack>
      </form>
    </>
  )
}
