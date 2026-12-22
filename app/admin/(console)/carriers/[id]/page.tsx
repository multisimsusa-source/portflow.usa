import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react"

import { ActionButton } from "@/components/admin/action-button"
import { CarrierForm } from "@/components/admin/carrier-form"
import { LogoForm } from "@/components/admin/logo-form"
import { CarrierMark } from "@/components/patterns/carrier-mark"
import { FormAlert } from "@/components/patterns/form-alert"
import { StatusTag } from "@/components/patterns/status-tag"
import { buttonVariants } from "@/components/ui/button"
import { removeLogo, saveCarrier, setCarrierActive, uploadLogo } from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"
import { logoUrl } from "@/lib/data/public"
import { centsToInput } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Carrier" }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }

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
  const index = Math.max(0, (all ?? []).findIndex((x) => x.id === id))
  const logo = logoUrl(c.logo_path)

  return (
    <div className="flex flex-col gap-8">
      <Link href="/admin/carriers" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        Carriers
      </Link>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <CarrierMark name={c.name} logoUrl={logo} index={index} size="lg" />
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="type-page-title">{c.name}</h1>
              {c.active ? <StatusTag tone="success">On</StatusTag> : <StatusTag tone="neutral">Off</StatusTag>}
            </div>
            {c.active && (
              <Link href={`/carriers/${c.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                See it on the website
                <ExternalLinkIcon className="size-3.5" aria-hidden />
              </Link>
            )}
          </div>
        </div>
        {c.active ? (
          <ActionButton
            action={setCarrierActive.bind(null, id, false)}
            confirm={{
              title: `Switch off ${c.name}?`,
              description: "Dealers can no longer order it and the website stops listing it. Orders already placed carry on.",
              action: "Switch off",
              destructive: true,
            }}
          >
            Switch off
          </ActionButton>
        ) : (
          <ActionButton action={setCarrierActive.bind(null, id, true)}>Switch on</ActionButton>
        )}
      </div>

      {sp.created && <FormAlert tone="success">Carrier saved. Add a logo below, then switch it on when it is ready.</FormAlert>}

      <section aria-labelledby="logo-heading" className="flex max-w-2xl flex-col gap-4 rounded-lg border bg-card p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="logo-heading" className="type-title text-lg">
            Logo
          </h2>
          {logo && (
            <ActionButton action={removeLogo.bind(null, id)} variant="ghost" size="sm">
              Remove logo
            </ActionButton>
          )}
        </div>
        {!logo && <p className="text-sm text-muted-foreground">No logo yet: dealers and visitors see the initials on a coloured tile.</p>}
        <LogoForm key={c.logo_path ?? "none"} action={uploadLogo.bind(null, id)} />
      </section>

      <section aria-labelledby="details-heading" className="flex flex-col gap-4">
        <h2 id="details-heading" className="type-title text-lg">
          Details
        </h2>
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
          }}
        />
      </section>
      <p className="text-sm text-muted-foreground">
        Prices for one dealer are set on that dealer&apos;s page, under{" "}
        <Link href="/admin/dealers" className={buttonVariants({ variant: "link", className: "h-auto p-0" })}>
          Dealers
        </Link>
        .
      </p>
    </div>
  )
}
