import type { Metadata } from "next"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AuthHeading } from "@/components/auth/auth-heading"
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } }

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams
  return (
    <>
      <AuthHeading title="Reset your password">We&apos;ll email you a link to set a new one.</AuthHeading>
      <ForgotPasswordForm expired={link === "expired"} />
      <VStack className="mt-8 border-t pt-6">
        <Text as="p" type="supporting">
          <Link href="/login" type="inherit" weight="medium">
            Back to sign in
          </Link>
        </Text>
      </VStack>
    </>
  )
}
