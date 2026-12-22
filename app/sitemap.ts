import type { MetadataRoute } from "next"

import { getPublicCarriers } from "@/lib/data/public"
import { legalNav, site } from "@/lib/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const carriers = await getPublicCarriers()
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({ url: `${site.url}${path}`, priority })
  return [
    page("/", 1),
    ...carriers.map((c) => page(`/carriers/${c.slug}`, 0.9)),
    page("/how-it-works", 0.7),
    page("/faq", 0.7),
    page("/request-access", 0.7),
    page("/about", 0.5),
    page("/contact", 0.5),
    ...legalNav.map((l) => page(l.href, 0.2)),
  ]
}
