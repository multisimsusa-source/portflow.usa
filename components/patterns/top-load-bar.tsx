"use client"

import { Suspense, useEffect, useRef, useSyncExternalStore } from "react"
import { usePathname, useSearchParams } from "next/navigation"

/**
 * One thin emerald bar across the top of the window while the app is working: a page is on its
 * way (a link, back or forward) or an action is running (a form's SubmitButton, an ActionButton).
 * It waits a moment before showing, so instant navigations never flash it; it creeps towards the
 * end while it waits, runs to the end when the work is done, and fades out.
 * Decorative (aria-hidden): buttons already say "Placing order", and Next announces new pages.
 *
 * Next has no global "navigation started" event, so a link click is read off the document; the
 * new pathname or query ending it is read with usePathname and useSearchParams.
 */

/* Shared state: how many actions are running, and whether a navigation is on its way. */
let actions = 0
let navigating = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
const isBusy = () => navigating || actions > 0

function startNavigation() {
  if (navigating) return
  navigating = true
  emit()
}
function endNavigation() {
  if (!navigating) return
  navigating = false
  emit()
}

/** Show the bar while `isActive` is true (an action that is running). */
export function useLoadSignal(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return
    actions += 1
    emit()
    return () => {
      actions -= 1
      emit()
    }
  }, [isActive])
}

/** A same-site page the router will load: not a new tab, a download, an export or a hash jump. */
export function isPageLink(event: MouseEvent): boolean {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  const a = (event.target as Element | null)?.closest?.("a[href]")
  if (!(a instanceof HTMLAnchorElement)) return false
  if ((a.target && a.target !== "_self") || a.hasAttribute("download")) return false
  const url = new URL(a.href, location.href)
  if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return false
  return url.pathname !== location.pathname || url.search !== location.search
}

// Wait this long before showing, so a prefetched page that arrives at once never flashes the bar.
const SHOW_AFTER_MS = 150
// Give up on a navigation that never lands (cancelled, or an error page that keeps the URL).
const NAVIGATION_TIMEOUT_MS = 15_000

function Bar() {
  const busy = useSyncExternalStore(subscribe, isBusy, () => false)
  const bar = useRef<HTMLSpanElement>(null)
  const shown = useRef(false)
  const pathname = usePathname()
  const search = useSearchParams()?.toString()
  const first = useRef(true)

  // A new page has rendered: the navigation is over.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    endNavigation()
  }, [pathname, search])

  useEffect(() => {
    const onClick = (e: MouseEvent) => isPageLink(e) && startNavigation()
    const onPop = () => startNavigation()
    document.addEventListener("click", onClick)
    window.addEventListener("popstate", onPop)
    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener("popstate", onPop)
    }
  }, [])

  // The bar is driven straight on its element (a CSS variable and a data attribute), so a
  // progress tick never re-renders anything.
  useEffect(() => {
    const el = bar.current
    if (!el) return
    const set = (phase: "idle" | "running" | "finishing", progress: number) => {
      el.dataset.phase = phase
      el.style.setProperty("--load-progress", String(progress))
    }
    if (busy) {
      let progress = 0
      // Start after a short wait; then creep towards 90%, slower the closer it gets.
      const show = setTimeout(() => {
        shown.current = true
        progress = 0.2
        set("running", progress)
      }, SHOW_AFTER_MS)
      const creep = setInterval(() => {
        if (!progress) return
        progress += (0.9 - progress) * 0.12
        set("running", progress)
      }, 400)
      const giveUp = navigating ? setTimeout(endNavigation, NAVIGATION_TIMEOUT_MS) : undefined
      return () => {
        clearTimeout(show)
        clearInterval(creep)
        clearTimeout(giveUp)
      }
    }
    if (!shown.current) return
    // Done: run to the end and fade, then reset out of sight.
    shown.current = false
    set("finishing", 1)
    const reset = setTimeout(() => set("idle", 0), 400)
    return () => clearTimeout(reset)
  }, [busy])

  return <span ref={bar} aria-hidden className="top-load-bar" data-phase="idle" />
}

/** Mount once, in the root layout. */
export function TopLoadBar() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  )
}
