import { brandHex, markGreen, markNavy } from "@/lib/brand-mark"

/**
 * The PF mark centred on a white tile, for the generated icons (ImageResponse markup:
 * literal colours and inline styles, because it can't read CSS). `radius` 0 for the Apple
 * icon, which iOS rounds itself.
 */
export function BrandTile({ size, radius }: { size: number; radius: number }) {
  const mark = Math.round(size * 0.78)
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: size, height: size, borderRadius: radius, background: brandHex.white }}>
      <svg width={mark} height={Math.round((mark * 75) / 86)} viewBox="0 0 86 75">
        {markNavy.map((p) => (
          <polygon key={p} points={p} fill={brandHex.navy} />
        ))}
        {markGreen.map((p) => (
          <polygon key={p} points={p} fill={brandHex.logo} />
        ))}
      </svg>
    </div>
  )
}
