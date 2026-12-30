"use client"

import { use, useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { isPageLink } from "@/components/patterns/top-load-bar"

/**
 * How one page gives way to the next (looks in app/globals.css, Page transitions).
 * - `curtain`  the website: on the click the old page sinks back and dims; once the new page's data
 *              is here a sheet rises over it, the pages change under the sheet, and it dissolves into
 *              the new page, whose own entrance then plays. Needs a PageCurtain in the layout.
 * - `settle`   the portal and console: a short lift, quick enough for all-day work
 *
 * Not the browser's View Transitions: those freeze the window while they photograph both pages (50
 * to 200ms on a slow machine). These moves are transform and opacity only, so they run off the main
 * thread and keep going while React puts the new page in. Back and Forward change at once: the
 * browser has its own swipe, and people going back want the page, not a show.
 */

const SINK_MS = 420
const COVER_MS = 300
const REVEAL_MS = 320
const SETTLE_MS = 200
// A navigation that never lands (offline, an error that keeps the address) gives the page back.
const GIVE_UP_MS = 12_000
const EASE_IN_OUT = "cubic-bezier(0.5, 0, 0.2, 1)"
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)"
const EASE_FADE = "cubic-bezier(0, 0, 0.58, 1)"

/* One navigation at a time, so one shared state: which page is on screen, and what covers it. */
let shownPath: string | null = null
let isHistory = false
let parts: { shade: HTMLElement; sheet: HTMLElement } | null = null
let covering: Promise<unknown> | null = null
let running: Animation[] = []
let giveUp: ReturnType<typeof setTimeout> | undefined

const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** The old page sinks back and dims: the answer to the click, whatever the network does. */
function sink() {
  if (!parts || running.length || isStill()) return
  const page = document.getElementById("main")
  const timing: KeyframeAnimationOptions = { duration: SINK_MS, easing: EASE_IN_OUT, fill: "forwards" }
  if (page) {
    // It shrinks towards the middle of the window, not of the page.
    const middle = window.innerHeight / 2 - page.getBoundingClientRect().top
    const transformOrigin = `50% ${middle}px`
    running.push(
      page.animate(
        [
          { transform: "none", transformOrigin },
          { transform: "translateY(-3vh) scale(0.94)", transformOrigin },
        ],
        timing
      )
    )
  }
  running.push(parts.shade.animate([{ opacity: 0 }, { opacity: 0.65 }], timing))
  giveUp = setTimeout(lift, GIVE_UP_MS)
}

/** Raises the sheet over the old page. Settles once nothing of the old page can be seen. */
function cover() {
  if (covering) return covering
  if (!parts || isHistory || isStill()) return null
  sink()
  const rise = parts.sheet.animate([{ transform: "translateY(104%)" }, { transform: "none" }], {
    duration: COVER_MS,
    easing: EASE_IN_OUT,
    fill: "forwards",
  })
  running.push(rise)
  // Cancelled (the reader went back) counts as done too: nothing may wait on it for ever.
  covering = rise.finished.catch(() => {})
  return covering
}

/** The new page is in, or the old one stays after all: whatever covers it dissolves. */
function lift() {
  clearTimeout(giveUp)
  const wasCovered = !!covering
  const wasSunk = running.length > 0
  for (const animation of running) animation.cancel()
  running = []
  covering = null
  if (!parts || !wasSunk) return
  const { shade, sheet } = parts
  const top = wasCovered ? sheet : shade
  top.animate([{ opacity: wasCovered ? 1 : 0.65, transform: "none" }, { opacity: 0, transform: "none" }], {
    duration: REVEAL_MS,
    easing: EASE_FADE,
  })
}

/**
 * The shade and the sheet, mounted once in the website's and the sign-in pages' layouts, before the
 * page. They sit over the page and under the bar, and never take a click.
 */
export function PageCurtain() {
  const shade = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  // Before the page's own effect, so a page that brings its own layout finds its sheet ready.
  useLayoutEffect(() => {
    parts = { shade: shade.current!, sheet: sheet.current! }
    return () => {
      parts = null
    }
  }, [])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]")
      if (!(a instanceof HTMLAnchorElement)) return
      const isHere = new URL(a.href, location.href).pathname === shownPath
      // Changed their mind and stayed: the page comes back up.
      if (isHere) return lift()
      if (!isPageLink(e)) return
      isHistory = false
      sink()
    }
    // Capture: known before the router starts to render the page it goes back to.
    const onPop = () => {
      isHistory = true
      if (location.pathname === shownPath) lift()
    }
    document.addEventListener("click", onClick)
    window.addEventListener("popstate", onPop, true)
    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener("popstate", onPop, true)
    }
  }, [])

  return (
    <div aria-hidden className="page-curtain">
      <div ref={shade} className="page-curtain-shade" />
      <div ref={sheet} className="page-curtain-sheet" />
    </div>
  )
}

/** Holds the new page back until the sheet covers the old one. The old page stays usable meanwhile. */
function CurtainGate({ pathname }: { pathname: string }) {
  if (typeof window !== "undefined" && shownPath !== null && pathname !== shownPath) {
    const covered = cover()
    if (covered) use(covered)
  }
  return null
}

/** Rendered from a template, around the page. */
export function PageTransition({ name, children }: { name: "curtain" | "settle"; children: React.ReactNode }) {
  const pathname = usePathname()
  const page = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (pathname === shownPath) return
    const isFirst = shownPath === null
    const wasHistory = isHistory
    shownPath = pathname
    isHistory = false
    if (name === "curtain") lift()
    // Not from nothing: an empty frame between two pages reads as a flicker.
    else if (!isFirst && !wasHistory && !isStill()) {
      page.current?.animate([{ opacity: 0.3, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: SETTLE_MS, easing: EASE_OUT })
    }
  }, [pathname, name])

  return (
    <div ref={page} className="min-w-0">
      {name === "curtain" && <CurtainGate pathname={pathname} />}
      {children}
    </div>
  )
}
