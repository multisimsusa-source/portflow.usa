import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { site } from "@/lib/site"

// Literal colours: ImageResponse cannot read CSS variables. Values match app/globals.css (light).
const c = { bg: "#f8fafd", ink: "#121824", muted: "#5c6472", primary: "#255dda", tiles: ["#c5dcff", "#b6f1d6", "#ffced5", "#fae8a2", "#bfe9fb"] }

export const alt = `${site.name}: port numbers in the area code you choose`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/** A field of area-code tiles beside the promise, in the site's map colours. */
export default async function OpengraphImage() {
  const font = (w: number) => readFile(join(process.cwd(), `assets/fonts/archivo-latin-${w}-normal.woff`))
  const [medium, heavy] = await Promise.all([font(500), font(800)])
  const codes = ["212", "305", "312", "415", "469", "617", "702", "786", "832", "909", "213", "404"]
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: c.bg, padding: 72, gap: 56, fontFamily: "Archivo" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", flexWrap: "wrap", width: 44, height: 44, gap: 2 }}>
              {[c.primary, c.tiles[1], c.tiles[3], c.tiles[2]].map((bg) => (
                <div key={bg} style={{ width: 21, height: 21, background: bg }} />
              ))}
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, color: c.ink }}>Portflow USA</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ fontSize: 68, fontWeight: 800, color: c.ink, lineHeight: 1.05, letterSpacing: -2 }}>
              Port numbers in the area code you choose
            </div>
            <div style={{ fontSize: 30, fontWeight: 500, color: c.muted }}>Phone number, account number and PIN for every line.</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 372, alignContent: "center", gap: 6 }}>
          {codes.map((code, i) => (
            <div
              key={code}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 120,
                height: 120,
                borderRadius: 8,
                background: code === "312" ? c.primary : c.tiles[i % 5],
                color: code === "312" ? "#ffffff" : c.ink,
                fontSize: 34,
                fontWeight: 800,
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
        { name: "Archivo", data: medium, weight: 500, style: "normal" },
        { name: "Archivo", data: heavy, weight: 800, style: "normal" },
      ],
    }
  )
}
