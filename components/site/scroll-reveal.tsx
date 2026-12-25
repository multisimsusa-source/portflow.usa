"use client"

import { useLayoutEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * Website sections (`.motion-reveal`) rise in once as they enter the screen, as a 400ms
 * entrance rather than scrubbed by scroll, so a section never rests half faded. Sections
 * already on screen when the page opens are shown as they are. Runs before paint, so nothing
 * on screen flashes; without script, or under Reduce Motion, every section is simply there.
 */
export function ScrollReveal() {
  const pathname = usePathname()
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-revealed")
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    )
    for (const el of document.querySelectorAll<HTMLElement>(".motion-reveal:not(.is-shown):not(.is-revealed)")) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-shown")
      else observer.observe(el)
    }
    document.documentElement.classList.add("reveal-armed")
    return () => observer.disconnect()
  }, [pathname])
  return null
}
