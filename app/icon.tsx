import { ImageResponse } from "next/og"

// The wordmark's four map tiles. Literal colours: ImageResponse cannot read CSS variables.
export const size = { width: 64, height: 64 }
export const contentType = "image/png"

export default function Icon() {
  const tiles = ["#255dda", "#b6f1d6", "#fae8a2", "#ffced5"]
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexWrap: "wrap", width: 64, height: 64, gap: 4, borderRadius: 12, overflow: "hidden" }}>
        {tiles.map((bg) => (
          <div key={bg} style={{ width: 30, height: 30, background: bg }} />
        ))}
      </div>
    ),
    size
  )
}
