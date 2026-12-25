import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { markGreen as green, markNavy as navy } from "@/lib/brand-mark"
import { site } from "@/lib/site"

// Literal colours: ImageResponse cannot read CSS variables. Values match app/globals.css (light).
const c = {
  bg: "#fcfeff",
  ink: "#1B242B",
  logo: "#10856A",
  primary: "#087b61",
  muted: "#5d646b",
  tile: "#f0f3f5",
  tileInk: "#5d646b",
}

export const alt = `${site.name}: port numbers in the area code you choose`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/**
 * The site's first screen in one card: the promise on the left, quiet area-code tiles with 312
 * in emerald, cut at the bottom right like the logo's bars. Area codes in Roboto Mono.
 */
export default async function OpengraphImage() {
  const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file))
  const [regular, semibold, mono] = await Promise.all([
    font("public-sans-latin-400-normal.woff"),
    font("public-sans-latin-600-normal.woff"),
    font("roboto-mono-latin-500-normal.ttf"),
  ])
  const codes = [
    "212",
    "305",
    "312",
    "415",
    "469",
    "617",
    "702",
    "786",
    "832",
    "909",
    "213",
    "646",
  ]
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: c.bg,
        padding: 72,
        gap: 56,
        fontFamily: "Public Sans",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="55" height="48" viewBox="0 0 86 75">
            {navy.map((p) => (
              <polygon key={p} points={p} fill={c.ink} />
            ))}
            {green.map((p) => (
              <polygon key={p} points={p} fill={c.logo} />
            ))}
          </svg>
          <div
            style={{
              display: "flex",
              fontSize: 36,
              fontWeight: 600,
              color: c.ink,
              letterSpacing: -1,
            }}
          >
            PortFlow<span style={{ fontWeight: 400, color: c.logo }}>USA</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 600,
              color: c.ink,
              lineHeight: 1.04,
              letterSpacing: -2.5,
            }}
          >
            Port numbers in your area code
          </div>
          <div style={{ fontSize: 30, fontWeight: 400, color: c.muted }}>
            Every number comes with its account number and PIN.
          </div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          width: 372,
          alignContent: "center",
          gap: 6,
        }}
      >
        {codes.map((code) => (
          <div
            key={code}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              width: 120,
              height: 120,
              borderRadius: 12,
              background: code === "312" ? c.primary : c.tile,
              color: code === "312" ? "#ffffff" : c.tileInk,
              fontFamily: "Roboto Mono",
              fontSize: 34,
              fontWeight: 500,
            }}
          >
            {code}
            {code === "312" && (
              // The logo's 45 degree cut at the bottom right, drawn in the page colour.
              <svg width="28" height="28" viewBox="0 0 28 28" style={{ position: "absolute", right: 0, bottom: 0 }}>
                <polygon points="28,0 28,28 0,28" fill={c.bg} />
              </svg>
            )}
          </div>
        ))}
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
