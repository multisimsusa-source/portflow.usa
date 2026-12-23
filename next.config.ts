import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Carrier logos (up to 1 MB) are uploaded through a server action.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // The share image reads its font from disk at request time.
  outputFileTracingIncludes: { "/opengraph-image": ["./assets/fonts/*.woff"] },
  // The development badge sat on the console's account footer (bottom left); it is dev-only.
  devIndicators: { position: "bottom-right" },
}

export default nextConfig
