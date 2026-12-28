"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis smooth scrolling for the public website, driven by GSAP's ticker so ScrollTrigger and
 * the scroll position move on the same frame. Off under Reduce Motion, where the browser's own
 * scrolling stays. In-page links (#carriers) glide too; the header's height is kept clear.
 */
export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const lenis = new Lenis({ duration: 1.1, anchors: { offset: -80 }, autoRaf: false })
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    // An opened FAQ answer or a loaded image changes the page height: re-measure the triggers.
    let frame = 0
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    resize.observe(document.body)

    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [pathname])

  return null
}
