import type { Metadata } from "next"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { AccessForm } from "@/components/site/access-form"
import { PageIntro } from "@/components/site/page-intro"
import { getPublicCarriers } from "@/lib/data/public"

export const metadata: Metadata = {
  title: "Become a dealer",
  description: "Request a Portflow USA dealer account to order port numbers by carrier, zip code and area code.",
  alternates: { canonical: "/request-access" },
}

const next = [
  { title: "We review your request", body: "We get your details by email and may message you to agree terms." },
  { title: "You set a password", body: "Once approved, you get an email with a link to set your password." },
  { title: "You add funds", body: "Pay us directly, for example by bank transfer. We add it to your wallet." },
  { title: "You order", body: "Sign in, pick a carrier, zip code, area code and quantity." },
]

export default async function RequestAccessPage() {
  const carriers = await getPublicCarriers()

  return (
    <>
      <PageIntro
        title="Become a dealer"
        lead="Dealer accounts are approved one by one. Tell us about your business and the carriers you need."
      />
      <section className="mx-auto grid max-w-6xl gap-14 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-12">
        <VStack className="lg:col-span-7">
          <AccessForm carriers={carriers.map((c) => c.name)} />
        </VStack>
        <VStack as="aside" gap={6} className="lg:col-span-4 lg:col-start-9">
          <Heading level={2} className="type-title text-xl">
            What happens next
          </Heading>
          <VStack as="ol">
            {next.map((step, index) => (
              <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
                {index < next.length - 1 && <span aria-hidden className="absolute top-8 bottom-1 left-[0.9rem] w-px bg-input" />}
                <span className="num grid size-7 shrink-0 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <VStack gap={1} paddingBlockStart={0.5}>
                  <Heading level={3} className="text-base">
                    {step.title}
                  </Heading>
                  <Text as="p" type="supporting">
                    {step.body}
                  </Text>
                </VStack>
              </li>
            ))}
          </VStack>
        </VStack>
      </section>
    </>
  )
}
