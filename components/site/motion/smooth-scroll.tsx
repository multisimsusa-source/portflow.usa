"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

// Re-measure once the page's height has held still this long, never in the middle of a page change.
const REMEASURE_AFTER_MS = 200

/**
 * Lenis smooth scrolling for the public website, driven by GSAP's ticker so ScrollTrigger and
 * the scroll position move on the same frame. Off under Reduce Motion, where the browser's own
 * scrolling stays. In-page links glide too; each target clears the header with its own scroll margin.
 * One instance serves every page; a page change only stops the glide that was under way.
 */
export function SmoothScroll() {
  const pathname = usePathname()
  const scroller = useRef<Lenis | null>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const lenis = new Lenis({ duration: 1.1, anchors: true, autoRaf: false })
    scroller.current = lenis
    lenis.on("scroll", ScrollTrigger.update)
    // Real time, not GSAP's: a long frame slows an entrance down (below), never the scroll.
    const tick = () => lenis.raf(performance.now())
    gsap.ticker.add(tick)
    // A frame held up by a page change counts as one frame, so the new page's entrance starts at
    // its start instead of jumping to its middle.
    gsap.ticker.lagSmoothing(80, 16)

    // An opened FAQ answer or a loaded image changes the page height: re-measure the triggers.
    let timer: ReturnType<typeof setTimeout> | undefined
    let height = document.body.offsetHeight
    const resize = new ResizeObserver(([entry]) => {
      const next = Math.round(entry!.contentRect.height)
      if (next === height) return
      height = next
      clearTimeout(timer)
      timer = setTimeout(() => ScrollTrigger.refresh(), REMEASURE_AFTER_MS)
    })
    resize.observe(document.body)

    return () => {
      resize.disconnect()
      clearTimeout(timer)
      gsap.ticker.remove(tick)
      scroller.current = null
      lenis.destroy()
    }
  }, [])

  // The router sets the new page's scroll position; a glide still running would pull it away again.
  useLayoutEffect(() => {
    scroller.current?.reset()
  }, [pathname])

  return null
}
