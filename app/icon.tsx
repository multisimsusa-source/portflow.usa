import { ImageResponse } from "next/og"

// The client's PF mark on a white tile. Literal colours: ImageResponse cannot read CSS variables.
export const size = { width: 64, height: 64 }
export const contentType = "image/png"

const navy = ["0,0 36,0 43,7 36,14 34,12 12,12", "12,15 12,38 23,38 12,49 12,63 0,75 0,27", "53,18 53,33 36,50 14,50 26,38 33,38"]
const green = ["53,0 86,0 74,12 56,12 35,33 35,18", "61,29 80,29 68,41 53,41 53,63 41,75 41,48"]

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, borderRadius: 14, background: "#ffffff" }}>
        <svg width="50" height="44" viewBox="0 0 86 75">
          {navy.map((p) => (
            <polygon key={p} points={p} fill="#1B242B" />
          ))}
          {green.map((p) => (
            <polygon key={p} points={p} fill="#10856A" />
          ))}
        </svg>
      </div>
    ),
    size
  )
}
