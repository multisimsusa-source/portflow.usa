"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { useNotify } from "@/components/patterns/notify"

/**
 * A success toast for an action that ended in a redirect ("Dealer created" lands on the new
 * dealer's page with `?created=1`). Shows once, then takes the flag out of the address so a
 * reload or a shared link doesn't repeat it.
 */
export function UrlNotice({ param, message, tone = "success" }: { param: string; message: string; tone?: "success" | "warning" }) {
  const notify = useNotify()
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const shown = useRef(false)
  const present = params.has(param)

  useEffect(() => {
    if (!present || shown.current) return
    shown.current = true
    notify[tone](message)
    const next = new URLSearchParams(params.toString())
    next.delete(param)
    const query = next.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }, [present, message, tone, notify, param, params, pathname, router])

  return null
}
