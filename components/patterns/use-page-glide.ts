"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"
import { useAnimatedLayout } from "@astryxdesign/core/hooks"

const reduceQuery = "(prefers-reduced-motion: reduce)"
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(reduceQuery)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** Whether the person asked for less motion; false on the server and before hydration. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(reduceQuery).matches, () => false)
}

/**
 * The Astryx size-change glide for a part inside the page's main element (a Collapsible
 * in an FAQ, the phone filters): when it opens or closes, it reveals from its edge and
 * everything after it in the page glides to its new place on the theme's move curve,
 * instead of jumping. Under Reduce Motion there is no glide at all: the layout changes at
 * once and only the opened part fades in (give it `motion-enter`), so nothing below it blinks.
 */
export function usePageGlide() {
  const containerRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    containerRef.current = document.getElementById("main") ?? document.querySelector("main")
  }, [])
  const glide = useAnimatedLayout({ containerRef })
  return useReducedMotion() ? undefined : glide
}
