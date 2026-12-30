"use client"

import { useRef } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

import { Container } from "@/components/site/layout"

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Sheets further back than this are out of sight, and wait there until their turn. */
const DEEPEST = 4

/** Where a sheet stands, by how many steps ahead of the reader it is. */
const place = (ahead: number) => ({ z: -260 * ahead, yPercent: -7.5 * ahead, rotationX: 0, opacity: ahead > 3 ? 0 : 1 })
const shadeAt = (ahead: number) => Math.min(ahead * 0.28, 0.84)

/** Behind the reader. A sheet stays solid all the way, so its words never mix with the next one's. */
const past = { z: 420, yPercent: 84, rotationX: -24 }

/**
 * Steps as sheets standing one behind another. The section holds still while the page scrolls
 * and the reader moves through them: the near sheet tips past and drops out below, the next comes up to meet them.
 * The sheets are an ordered list; under Reduce Motion, on very short screens or without script
 * they are simply a column (see .in-hw-tunnel in app/styles/site-inner.css, same conditions).
 */
export function StepTunnel({ children, count }: { children: React.ReactNode; count: number }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference) and (min-height: 40rem)", (context) => {
        const build = () => {
          const el = root.current!
          const sheets = gsap.utils.toArray<HTMLElement>("[data-sheet]", el)
          const bars = gsap.utils.toArray<HTMLElement>("[data-bar]", el)
          const last = sheets.length - 1
          // Tied straight to the scroll: Lenis has already smoothed it, and a second lag would trail behind the hand.
          const tl = gsap.timeline({
            defaults: { ease: "power1.inOut", duration: 0.62 },
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
          })
          sheets.forEach((sheet, i) => {
            const shade = sheet.querySelector("[data-shade]")
            const from = Math.min(i, DEEPEST)
            gsap.set(sheet, { ...place(from), zIndex: sheets.length - i, transformOrigin: "50% 0%" })
            gsap.set(shade, { opacity: shadeAt(from) })
            // Each move takes 0.62 of its step; the rest of it the sheet holds still to be read.
            for (let step = Math.max(i - DEEPEST, 0); step < last && step <= i; step++) {
              const ahead = i - step - 1
              const at = step + 0.38
              if (ahead < 0) {
                // Leaves faster than the next arrives, and is not drawn once it is gone.
                tl.to(sheet, { ...past, ease: "power1.in", duration: 0.5 }, at).set(sheet, { opacity: 0 }, at + 0.5)
                break
              }
              tl.to(sheet, place(ahead), at)
              if (shadeAt(ahead) !== shadeAt(ahead + 1)) tl.to(shade, { opacity: shadeAt(ahead) }, at)
            }
          })
          bars.forEach((bar, i) => tl.to(bar, { scaleX: 1, ease: "none", duration: i < last ? 1 : 0.4 }, i))
        }
        // Set up a screen before it is reached, not while the page is opening.
        const near = new IntersectionObserver(
          ([entry]) => {
            if (!entry?.isIntersecting) return
            near.disconnect()
            context.add(build)
          },
          { rootMargin: "1000000px 0px 100% 0px" }
        )
        near.observe(root.current!)
        return () => near.disconnect()
      })
      return () => mm.revert()
    },
    { scope: root }
  )

  return (
    <div ref={root} className="in-hw-tunnel">
      <div className="in-hw-stage">
        <Container className="h-full min-h-0">
          <ol className="in-hw-sheets">{children}</ol>
        </Container>
        <Container>
          <div aria-hidden className="in-hw-progress">
            {Array.from({ length: count }, (_, i) => (
              <span key={i}>
                <span data-bar />
              </span>
            ))}
          </div>
        </Container>
      </div>
    </div>
  )
}
