import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The share image reads its font from disk at request time.
  outputFileTracingIncludes: { "/opengraph-image": ["./assets/fonts/*.woff"] },
}

export default nextConfig
