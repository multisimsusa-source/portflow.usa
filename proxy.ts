import { NextResponse, type NextRequest } from "next/server"
import { createServerClient } from "@supabase/ssr"

/**
 * Refreshes the Supabase session cookie and keeps signed-out visitors out of the portals.
 * This is an optimistic gate only: real authorisation happens in lib/auth.ts and in
 * Postgres row level security.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options)
      },
    },
  })

  const { data } = await supabase.auth.getClaims()
  const { pathname } = request.nextUrl
  const isDesignPage = pathname === "/admin/design" && process.env.NODE_ENV !== "production"

  if (!data?.claims?.sub && !isDesignPage) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.search = ""
    if (pathname !== "/portal" && pathname !== "/admin") url.searchParams.set("next", pathname)
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*", "/api/export/:path*"],
}
