import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { markGreen, markNavy } from "@/lib/brand-mark"
import { getPublicCarrier } from "@/lib/data/public"
import { money, plural } from "@/lib/format"
import { site } from "@/lib/site"

// Literal colours: ImageResponse cannot read CSS variables. Values match app/globals.css (light).
const c = { bg: "#fcfeff", ink: "#1B242B", logo: "#10856A", muted: "#5d646b", hairline: "#e3e7ea" }

export const alt = `${site.name} carrier port numbers`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** A carrier page's share card: the wordmark, the carrier's logo on its white tile, and its name and price. */
export default async function CarrierImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const carrier = await getPublicCarrier(slug)
  const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file))
  const [regular, semibold, mono] = await Promise.all([
    font("public-sans-latin-400-normal.woff"),
    font("public-sans-latin-600-normal.woff"),
    font("roboto-mono-latin-500-normal.ttf"),
  ])
  // The bundled logo, when the carrier has one (uploaded logos stay on the page).
  const logo = await readFile(join(process.cwd(), "public/carriers", `${slug}.svg`))
    .then((svg) => `data:image/svg+xml;base64,${svg.toString("base64")}`)
    .catch(() => null)
  const name = carrier?.name ?? "Carrier"

  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", background: c.bg, padding: 72, fontFamily: "Public Sans" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <svg width="55" height="48" viewBox="0 0 86 75">
          {markNavy.map((p) => (
            <polygon key={p} points={p} fill={c.ink} />
          ))}
          {markGreen.map((p) => (
            <polygon key={p} points={p} fill={c.logo} />
          ))}
        </svg>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 600, color: c.ink, letterSpacing: -1 }}>
          PortFlow<span style={{ fontWeight: 400, color: c.logo }}>USA</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 48 }}>
        {logo && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 280, height: 168, borderRadius: 16, border: `2px solid ${c.hairline}`, background: "#ffffff" }}>
            <img src={logo} width={200} height={96} style={{ objectFit: "contain" }} alt="" />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <div style={{ fontSize: 72, fontWeight: 600, color: c.ink, lineHeight: 1.04, letterSpacing: -2.5 }}>{`${name} port numbers`}</div>
          {carrier && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontSize: 30, color: c.muted }}>
              From
              <span style={{ fontFamily: "Roboto Mono", fontWeight: 500, color: c.ink }}>{money(carrier.display_price_cents)}</span>
              {`each, valid for ${plural(carrier.validity_days, "day")}`}
            </div>
          )}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Public Sans", data: regular, weight: 400, style: "normal" },
        { name: "Public Sans", data: semibold, weight: 600, style: "normal" },
        { name: "Roboto Mono", data: mono, weight: 500, style: "normal" },
      ],
    }
  )
}
