import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"

import { CarrierForm } from "@/components/admin/carrier-form"
import { LogoForm } from "@/components/admin/logo-form"
import { ActionButton } from "@/components/patterns/action-button"
import { CarrierMark, hasBundledLogo } from "@/components/patterns/carrier-mark"
import { UrlNotice } from "@/components/patterns/url-notice"
import { PageHeader } from "@/components/patterns/page-header"
import { SettingsSection } from "@/components/patterns/settings-section"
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

export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) return { title: "Carrier" }
  const { data } = await (
    await createClient()
  )
    .from("carriers")
    .select("name")
    .eq("id", id)
    .maybeSingle()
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

  return (
    <VStack gap={6}>
      <div
        data-carrier={c.slug}
        data-off={!c.active || undefined}
        className="surface-carrier setup-brand"
      >
        <span aria-hidden className="setup-brand-ghost">
          {c.name}
        </span>
        <PageHeader
          breadcrumbs={[
            { href: "/admin/carriers", label: "Carriers" },
            { label: c.name },
          ]}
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
      </div>

      {sp.created && (
        <UrlNotice
          param="created"
          message="Carrier created. Add a logo, then switch it on to list it."
        />
      )}

      <SettingsSection
        id="logo-heading"
        title="Logo"
        description={
          logo
            ? "Your uploaded logo, shown on the website and in the portal. Upload a file to replace it."
            : hasBundledLogo(c.slug)
              ? "Using the built-in logo. Upload a file to replace it."
              : "No logo. Dealers and visitors see the carrier's initials."
        }
      >
        <LogoForm
          key={c.logo_path ?? "none"}
          action={uploadLogo.bind(null, id)}
        />
        {logo && (
          <HStack>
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
          </HStack>
        )}
      </SettingsSection>
      <SettingsSection
        id="details-heading"
        layout="stack"
        title="Details"
        description={
          <>
            What dealers order and what the website lists. To give one dealer a
            different price, use the Prices tab on their{" "}
            <Link href="/admin/dealers" type="inherit">
              dealer page
            </Link>
            .
          </>
        }
      >
        <CarrierForm
          key={c.updated_at}
          action={saveCarrier.bind(null, id)}
          submitLabel="Save changes"
          logoUrl={logo}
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
      </SettingsSection>
    </VStack>
  )
}
