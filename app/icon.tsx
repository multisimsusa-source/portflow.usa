import { ImageResponse } from "next/og"

// The wordmark's four tiles: ink on the diagonal, light grey off it. Literal colours: ImageResponse cannot read CSS variables.
export const size = { width: 64, height: 64 }
export const contentType = "image/png"

export default function Icon() {
  const tiles = ["#17181c", "#c5c6ca", "#c5c6ca", "#17181c"]
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexWrap: "wrap", width: 64, height: 64, gap: 4, borderRadius: 12, overflow: "hidden" }}>
        {tiles.map((bg, i) => (
          <div key={i} style={{ width: 30, height: 30, background: bg }} />
        ))}
      </div>
    ),
    size
  )
}
