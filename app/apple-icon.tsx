import { ImageResponse } from "next/og"

import { BrandTile } from "@/app/brand-tile"

// Home screen and bookmark tile on iPhone and iPad: square, iOS rounds the corners itself.
export const size = { width: 180, height: 180 }
export const contentType = "image/png"

export default function AppleIcon() {
  return new ImageResponse(<BrandTile size={180} radius={0} />, size)
}
