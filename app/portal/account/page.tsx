import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Link } from "@astryxdesign/core/Link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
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
    <VStack gap={8}>
      <PageHeader title="Account" />
      <SettingsSection
        id="details"
        title="Details"
        description={
          <>
            To change these details,{" "}
            <Link href="/contact" type="inherit" weight="medium">
              contact us
            </Link>
            .
          </>
        }
      >
        <Card>
          {/* Label over value, so a long email keeps the card's full width and wraps only at
              its own breaks; a phone number never splits across lines. */}
          <MetadataList columns="multi">
            {details.map(([label, value]) => (
              <MetadataListItem key={label} label={label}>
                <Text
                  weight="medium"
                  className={
                    mono.has(label) && dealer.phone
                      ? "num whitespace-nowrap"
                      : "wrap-anywhere"
                  }
                >
                  {value}
                </Text>
              </MetadataListItem>
            ))}
          </MetadataList>
        </Card>
      </SettingsSection>
      <Divider />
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
