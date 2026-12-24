import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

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
const navy = [
  "0,0 36,0 43,7 36,14 34,12 12,12",
  "12,15 12,38 23,38 12,49 12,63 0,75 0,27",
  "53,18 53,33 36,50 14,50 26,38 33,38",
]
const green = [
  "53,0 86,0 74,12 56,12 35,33 35,18",
  "61,29 80,29 68,41 53,41 53,63 41,75 41,48",
]

export const alt = `${site.name}: port numbers in the area code you choose`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** The site's first screen in one card: the promise on the left, quiet area-code tiles with 312 in emerald. */
export default async function OpengraphImage() {
  const font = (w: number) =>
    readFile(join(process.cwd(), `assets/fonts/public-sans-latin-${w}-normal.woff`))
  const [regular, semibold] = await Promise.all([font(400), font(600)])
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
    "404",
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
              width: 120,
              height: 120,
              borderRadius: 12,
              background: code === "312" ? c.primary : c.tile,
              color: code === "312" ? "#ffffff" : c.tileInk,
              fontSize: 34,
              fontWeight: 600,
            }}
          >
            {code}
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Public Sans", data: regular, weight: 400, style: "normal" },
        { name: "Public Sans", data: semibold, weight: 600, style: "normal" },
      ],
    }
  )
}
