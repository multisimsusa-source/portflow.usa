import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierForm } from "@/components/admin/carrier-form"
import { LogoForm } from "@/components/admin/logo-form"
import { ActionButton } from "@/components/patterns/action-button"
import { CarrierMark, hasBundledLogo } from "@/components/patterns/carrier-mark"
import { UrlNotice } from "@/components/patterns/url-notice"
import { PageHeader } from "@/components/patterns/page-header"
import { ActiveTag } from "@/components/patterns/status-tag"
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


type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ created?: string }>
}

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) return { title: "Carrier" }
  const { data } = await (await createClient()).from("carriers").select("name").eq("id", id).maybeSingle()
  return { title: data?.name ?? "Carrier" }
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

  // The whole page keeps the form's width, so "Switch off" sits at the edge of the content.
  return (
    <VStack gap={8} className="max-w-2xl">
      <PageHeader
        breadcrumbs={[{ href: "/admin/carriers", label: "Carriers" }, { label: c.name }]}
        title={c.name}
        media={
          <CarrierMark
            name={c.name}
            slug={c.slug}
            logoUrl={logo}
            index={index}
            size="lg"
          />
        }
        status={<ActiveTag isActive={c.active} />}
        description={
          c.active ? (
            <Link
              href={`/carriers/${c.slug}`}
              isExternalLink
              color="secondary"
              type="inherit"
            >
              View on website
            </Link>
          ) : (
            "Hidden from dealers and the website"
          )
        }
        actions={
          c.active ? (
            <ActionButton
              label="Switch off"
              action={setCarrierActive.bind(null, id, false)}
              confirm={{
                title: `Switch off ${c.name}?`,
                description:
                  "Dealers can no longer order this carrier and the website stops listing it at once. Orders already placed are not affected. You can switch it back on at any time.",
                action: "Switch off",
                destructive: true,
              }}
            />
          ) : (
            <ActionButton
              label="Switch on"
              action={setCarrierActive.bind(null, id, true)}
            />
          )
        }
      />

      {sp.created && <UrlNotice param="created" message="Carrier created. Add a logo, then switch it on to list it." />}

      <section aria-labelledby="logo-heading">
        <Card>
          <VStack gap={4}>
            <HStack justify="between" align="center" gap={4}>
              <Heading level={3} accessibilityLevel={2} id="logo-heading">
                Logo
              </Heading>
              {logo && (
                <ActionButton
                  label="Remove logo"
                  action={removeLogo.bind(null, id)}
                  variant="ghost"
                  confirm={{
                    title: "Remove this logo?",
                    description: hasBundledLogo(c.slug)
                      ? "The carrier goes back to its built-in logo on the website and in the portal."
                      : "The carrier shows its initials on the website and in the portal until you upload a new logo.",
                    action: "Remove logo",
                    destructive: true,
                  }}
                />
              )}
            </HStack>
            {!logo && (
              <Text type="supporting" as="p">
                {hasBundledLogo(c.slug)
                  ? "Using the built-in logo. Upload a file to replace it."
                  : "No logo. Dealers and visitors see the carrier's initials."}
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
        <Card>
          <VStack gap={4}>
            <Heading level={3} accessibilityLevel={2} id="details-heading">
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
        </Card>
      </section>
      <Text type="supporting" as="p">
        Set a different price for one dealer on the Prices tab of their{" "}
        <Link href="/admin/dealers" type="inherit">
          dealer page
        </Link>
        .
      </Text>
    </VStack>
  )
}
