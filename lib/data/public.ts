import "server-only"

import { unstable_cache } from "next/cache"

import { createPublicClient } from "@/lib/supabase/public"

/**
 * Public catalogue reads, cached across visitors under the "carriers" tag. Admin changes
 * to carriers or contact settings call updateTag("carriers") so the site changes at once.
 */

export const CATALOG_TAG = "carriers"

export type PublicCarrier = {
  id: string
  slug: string
  name: string
  logo_path: string | null
  line_type: string
  validity_days: number
  delivery_time: string
  display_price_cents: number
}

export const getPublicCarriers = unstable_cache(
  async (): Promise<PublicCarrier[]> => {
    const { data, error } = await createPublicClient()
      .from("public_carriers")
      .select("id, slug, name, logo_path, line_type, validity_days, delivery_time, display_price_cents")
      .order("sort")
      .order("name")
    if (error) throw error
    return (data ?? []) as PublicCarrier[]
  },
  ["public-carriers"],
  { tags: [CATALOG_TAG], revalidate: 3600 }
)

export async function getPublicCarrier(slug: string) {
  return (await getPublicCarriers()).find((c) => c.slug === slug) ?? null
}

export const getContactDetails = unstable_cache(
  async () => {
    const { data } = await createPublicClient().from("public_settings").select("whatsapp_number, contact_email").maybeSingle()
    return { whatsapp: data?.whatsapp_number ?? "", email: data?.contact_email ?? "" }
  },
  ["public-contact"],
  { tags: [CATALOG_TAG], revalidate: 3600 }
)

/** Public URL of a carrier logo in storage, or null. */
export const logoUrl = (path: string | null) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/carrier-logos/${path}` : null
