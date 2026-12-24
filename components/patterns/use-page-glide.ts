"use client"

import { useEffect, useRef } from "react"
import { useAnimatedLayout } from "@astryxdesign/core/hooks"

/**
 * The Astryx size-change glide for a part inside the page's main element (a Collapsible
 * in an FAQ, the phone filters): when it opens or closes, it reveals from its edge and
 * everything after it in the page glides to its new place on the theme's move curve,
 * instead of jumping. Reduce Motion is Astryx's own (at once with a mouse, a fade by touch).
 */
export function usePageGlide() {
  const containerRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    containerRef.current = document.getElementById("main") ?? document.querySelector("main")
  }, [])
  return useAnimatedLayout({ containerRef })
}
