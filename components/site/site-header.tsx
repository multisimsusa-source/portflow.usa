import { SiteNav, type NavCarrier } from "@/components/site/site-nav"
import { getPublicCarriers, logoUrl } from "@/lib/data/public"

/** The carriers the menu lists. A failed read leaves the menu as a plain link, never a broken page. */
async function navCarriers(): Promise<NavCarrier[]> {
  try {
    const carriers = await getPublicCarriers()
    return carriers.map((c) => ({
      slug: c.slug,
      name: c.name,
      logoUrl: logoUrl(c.logo_path),
      lineType: c.line_type,
      validityDays: c.validity_days,
      priceCents: c.display_price_cents,
    }))
  } catch (error) {
    console.error("[header] carriers", error)
    return []
  }
}

/**
 * Three floating islands of glass, 60px and sticky: the wordmark, a Carriers mega menu that lists every active
 * carrier with its price, the page links, a text link to the portal and one button.
 */
export async function SiteHeader() {
  const carriers = await navCarriers()
  return (
    <header className="site-bar pointer-events-none sticky top-0 z-40 px-3 pt-3 pb-1 md:px-5">
      <SiteNav carriers={carriers} />
    </header>
  )
}
