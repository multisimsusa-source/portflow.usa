import type { Metadata } from "next"
import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireDealer } from "@/lib/auth"
import { getDealer } from "@/lib/data/portal"
import { phone } from "@/lib/format"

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
      <section aria-labelledby="details" className="grid gap-6 lg:grid-cols-12">
        <VStack gap={2} className="lg:col-span-4">
          <Heading level={2} id="details">
            Details
          </Heading>
          <Text type="supporting" as="p">
            To change these details,{" "}
            <Link href="/contact" type="inherit" weight="medium">
              contact us
            </Link>
            .
          </Text>
        </VStack>
        <Card className="lg:col-span-8">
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
      </section>
      <Divider />
      <section
        aria-labelledby="password"
        className="grid gap-6 lg:grid-cols-12"
      >
        <VStack gap={2} className="lg:col-span-4">
          <Heading level={2} id="password">
            Password
          </Heading>
          <Text type="supporting" as="p">
            To reset a forgotten password, sign out and choose Reset password
            on the sign-in page.
          </Text>
        </VStack>
        <VStack className="lg:col-span-8">
          <ChangePasswordForm email={session.email} />
        </VStack>
      </section>
    </VStack>
  )
}
