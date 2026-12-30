import type { Metadata } from "next"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireDealer } from "@/lib/auth"
import { getDealer } from "@/lib/data/portal"
import { phone } from "@/lib/format"
import { SettingsSection } from "@/components/patterns/settings-section"

export const metadata: Metadata = { title: "Account" }

export default async function AccountPage() {
  const session = await requireDealer()
  const dealer = await getDealer(session.id)
  const details = [
    ["Business name", dealer.businessName],
    ["Your name", session.fullName],
    ["Sign-in email", session.email],
    ["Phone or WhatsApp", dealer.phone ? phone(dealer.phone) : "Not set"],
  ] as const
  const mono = new Set(["Phone or WhatsApp"])

  return (
    <VStack gap={6}>
      <PageHeader title="Account" />
      <section aria-labelledby="details" className="panel portal-identity">
        <VStack gap={2} className="relative sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
          <h2 id="details" className="portal-title">Details</h2>
          <Text color="secondary" as="p">
            To change these details,{" "}
            <Link href="/contact" type="inherit" weight="medium">
              contact us
            </Link>
            .
          </Text>
        </VStack>
        {/* The business is the page's one big thing; a long email wraps only at its own breaks,
            and a phone number never splits across lines. */}
        <dl className="portal-identity-facts">
          {details.map(([label, value], i) => (
            <VStack key={label} gap={1} className="min-w-0">
              <dt>
                <Text color="secondary">{label}</Text>
              </dt>
              <dd
                className={
                  i === 0
                    ? "portal-display wrap-anywhere"
                    : mono.has(label) && dealer.phone
                      ? "num text-lg font-semibold whitespace-nowrap"
                      : "text-lg font-semibold wrap-anywhere"
                }
              >
                {value}
              </dd>
            </VStack>
          ))}
        </dl>
      </section>
      <SettingsSection
        id="password"
        title="Password"
        description="To reset a forgotten password, sign out and choose Reset password on the sign-in page."
      >
        <ChangePasswordForm email={session.email} />
      </SettingsSection>
    </VStack>
  )
}
