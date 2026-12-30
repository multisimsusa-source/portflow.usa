"use client"

import { useRef } from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"

import { cn } from "@/lib/utils"

gsap.registerPlugin(useGSAP)

/**
 * A solid thing that turns towards the mouse. The pointer is read over the nearest `area`, which
 * itself stays still, so turning never moves the thing out from under the cursor. A card's face also
 * learns where the light falls (--hh-x, --hh-y); set there and not on the area, so a move restyles
 * one element and not everything inside. Mouse only, and never under Reduce Motion.
 */
export function Tilt({ area, max = 5, className, children }: { area: string; max?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        const el = ref.current!
        const host = el.closest<HTMLElement>(area)
        if (!host) return
        const face = el.querySelector<HTMLElement>(".hh-sim-face")
        const to = { duration: 0.7, ease: "power3.out" }
        const x = gsap.quickTo(el, "rotationX", to)
        const y = gsap.quickTo(el, "rotationY", to)
        const move = (e: PointerEvent) => {
          const r = host.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          x((0.5 - py) * 2 * max)
          y((px - 0.5) * 2 * max)
          face?.style.setProperty("--hh-x", `${px * 100}%`)
          face?.style.setProperty("--hh-y", `${py * 100}%`)
        }
        const rest = () => {
          x(0)
          y(0)
        }
        host.addEventListener("pointermove", move, { passive: true })
        host.addEventListener("pointerleave", rest)
        return () => {
          host.removeEventListener("pointermove", move)
          host.removeEventListener("pointerleave", rest)
        }
      })
      return () => mm.revert()
    },
    { scope: ref }
  )

  return (
    <div ref={ref} className={cn("hh-solid", className)}>
      {children}
    </div>
  )
}
