import type { NextConfig } from "next"

const isDev = process.env.NODE_ENV !== "production"

/**
 * Supabase is the only other origin the browser talks to: carrier logos (img-src), and the
 * REST, auth and realtime calls (connect-src, http(s) and its websocket twin). Local is
 * http/ws on 127.0.0.1; production is https/wss.
 */
function supabaseOrigins() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!raw) return { http: "", ws: "" }
  const url = new URL(raw)
  return { http: url.origin, ws: `${url.protocol === "https:" ? "wss:" : "ws:"}//${url.host}` }
}

/**
 * The Content Security Policy. Scripts and styles allow 'unsafe-inline': nonces would force
 * every page (the static website included) into dynamic rendering and a proxy on every path.
 * Development also needs 'unsafe-eval' (React's error overlay) and the HMR websocket.
 */
function contentSecurityPolicy() {
  const supabase = supabaseOrigins()
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", supabase.http],
    "font-src": ["'self'", "data:"],
    // blob: the scroll film is fetched whole, then played from memory.
    "media-src": ["'self'", "blob:"],
    "connect-src": ["'self'", supabase.http, supabase.ws, ...(isDev ? ["ws://localhost:*", "ws://127.0.0.1:*"] : [])],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
  }
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values.filter(Boolean)].join(" "))
    .join("; ")
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Every response: no framing (one-click owner actions), no sniffing, a CSP as a second line
  // behind React's escaping.
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  // Carrier logos (up to 1 MB) are uploaded through a server action.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
  // The share image reads its font from disk at request time.
  outputFileTracingIncludes: { "/opengraph-image": ["./assets/fonts/*.woff"] },
  // The development badge sat on the console's account footer (bottom left); it is dev-only.
  devIndicators: { position: "bottom-right" },
  // Development logs every server action with its arguments; the fill action carries account
  // numbers and PINs, which never go in logs.
  logging: { serverFunctions: false },
}

export default nextConfig
