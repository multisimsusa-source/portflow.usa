import { ImageResponse } from "next/og"

import { BrandTile } from "@/app/brand-tile"

// The client's PF mark on a white tile: 64px for browser tabs, 192 and 512 for the web
// manifest (a dealer adding the portal to an Android home screen). Served at /icon/<size>.
const sizes = [64, 192, 512] as const

export function generateImageMetadata() {
  return sizes.map((s) => ({ id: String(s), size: { width: s, height: s }, contentType: "image/png" }))
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const s = Number(await id) || 64
  return new ImageResponse(<BrandTile size={s} radius={Math.round(s * 0.22)} />, { width: s, height: s })
}
