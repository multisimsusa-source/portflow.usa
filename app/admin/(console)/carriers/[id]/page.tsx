import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/patterns/back-link"
import { CarrierForm } from "@/components/admin/carrier-form"
import { LogoForm } from "@/components/admin/logo-form"
import { ActionButton } from "@/components/patterns/action-button"
import { CarrierMark } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"
import { StatusTag } from "@/components/patterns/status-tag"
import {
  removeLogo,
  saveCarrier,
  setCarrierActive,
  uploadLogo,
} from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"
import { logoUrl } from "@/lib/data/public"
import { centsToInput } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Carrier" }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ created?: string }>
}

export default async function CarrierPage({ params, searchParams }: Props) {
  await requireAdmin()
  const [{ id }, sp] = await Promise.all([params, searchParams])
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const supabase = await createClient()
  const [{ data: c }, { data: all }] = await Promise.all([
    supabase.from("carriers").select("*").eq("id", id).maybeSingle(),
    supabase.from("carriers").select("id").order("sort").order("name"),
  ])
  if (!c) notFound()
  const index = Math.max(
    0,
    (all ?? []).findIndex((x) => x.id === id)
  )
  const logo = logoUrl(c.logo_path)

  return (
    <VStack gap={8}>
      <BackLink href="/admin/carriers">Carriers</BackLink>

      <VStack
        gap={4}
        className="md:flex-row md:items-center md:justify-between"
      >
        <HStack gap={4} align="center">
          <CarrierMark
            name={c.name}
            slug={c.slug}
            logoUrl={logo}
            index={index}
            size="lg"
          />
          <VStack gap={1}>
            <HStack gap={3} align="center" wrap="wrap">
              <Heading level={1}>{c.name}</Heading>
              {c.active ? (
                <StatusTag tone="success">On</StatusTag>
              ) : (
                <StatusTag tone="neutral">Off</StatusTag>
              )}
            </HStack>
            {c.active && (
              <Link
                href={`/carriers/${c.slug}`}
                isExternalLink
                color="secondary"
                type="supporting"
              >
                See it on the website
              </Link>
            )}
          </VStack>
        </HStack>
        <HStack>
          {c.active ? (
            <ActionButton
              label="Switch off"
              action={setCarrierActive.bind(null, id, false)}
              confirm={{
                title: `Switch off ${c.name}?`,
                description:
                  "Dealers can no longer order it and the website stops listing it. Orders already placed carry on.",
                action: "Switch off",
                destructive: true,
              }}
            />
          ) : (
            <ActionButton
              label="Switch on"
              action={setCarrierActive.bind(null, id, true)}
            />
          )}
        </HStack>
      </VStack>

      {sp.created && (
        <FormAlert tone="success">
          Carrier saved. Add a logo below, then switch it on when it is ready.
        </FormAlert>
      )}

      <section aria-labelledby="logo-heading" className="max-w-2xl">
        <Card padding={5}>
          <VStack gap={4}>
            <HStack justify="between" align="center" gap={4}>
              <Heading level={2} id="logo-heading">
                Logo
              </Heading>
              {logo && (
                <ActionButton
                  label="Remove logo"
                  action={removeLogo.bind(null, id)}
                  variant="ghost"
                />
              )}
            </HStack>
            {!logo && (
              <Text type="supporting" as="p">
                No logo yet: dealers and visitors see the initials on a coloured
                tile.
              </Text>
            )}
            <LogoForm
              key={c.logo_path ?? "none"}
              action={uploadLogo.bind(null, id)}
            />
          </VStack>
        </Card>
      </section>

      <section aria-labelledby="details-heading">
        <VStack gap={4}>
          <Heading level={2} id="details-heading">
            Details
          </Heading>
          <CarrierForm
            key={c.updated_at}
            action={saveCarrier.bind(null, id)}
            submitLabel="Save changes"
            values={{
              name: c.name,
              slug: c.slug,
              line_type: c.line_type,
              validity_days: String(c.validity_days),
              delivery_time: c.delivery_time,
              default_price: centsToInput(c.default_price_cents),
              display_price: centsToInput(c.display_price_cents),
              fulfilment: c.fulfilment,
              pin_min_length: String(c.pin_min_length),
              pin_max_length: String(c.pin_max_length),
            }}
          />
        </VStack>
      </section>
      <Text type="supporting" as="p">
        Prices for one dealer are set on that dealer&apos;s page, under{" "}
        <Link href="/admin/dealers" type="inherit">
          Dealers
        </Link>
        .
      </Text>
    </VStack>
  )
}
