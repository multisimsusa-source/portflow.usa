import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { site } from "@/lib/site"

// Literal colours: ImageResponse cannot read CSS variables. Values match app/globals.css (light).
const c = { bg: "#fdfdfe", ink: "#17181c", muted: "#686b74", tile: "#f1f2f4", tileInk: "#686b74" }

export const alt = `${site.name}: port numbers in the area code you choose`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** The site's first screen in one card: the promise on the left, quiet area-code tiles with 312 in ink. */
export default async function OpengraphImage() {
  const font = (w: number) => readFile(join(process.cwd(), `assets/fonts/geist-latin-${w}-normal.woff`))
  const [regular, semibold] = await Promise.all([font(400), font(600)])
  const codes = ["212", "305", "312", "415", "469", "617", "702", "786", "832", "909", "213", "404"]
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: c.bg, padding: 72, gap: 56, fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", flexWrap: "wrap", width: 40, height: 40, gap: 2, borderRadius: 6, overflow: "hidden" }}>
              {[c.ink, "#c5c6ca", "#c5c6ca", c.ink].map((bg, i) => (
                <div key={i} style={{ width: 19, height: 19, background: bg }} />
              ))}
            </div>
            <div style={{ fontSize: 34, fontWeight: 600, color: c.ink, letterSpacing: -1 }}>Portflow USA</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 72, fontWeight: 600, color: c.ink, lineHeight: 1.04, letterSpacing: -2.5 }}>Port numbers in your area code</div>
            <div style={{ fontSize: 30, fontWeight: 400, color: c.muted }}>Phone number, account number and PIN for every line.</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 372, alignContent: "center", gap: 6 }}>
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
                background: code === "312" ? c.ink : c.tile,
                color: code === "312" ? "#ffffff" : c.tileInk,
                fontSize: 34,
                fontWeight: 600,
              }}
            >
              {code}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
      ],
    }
  )
}
