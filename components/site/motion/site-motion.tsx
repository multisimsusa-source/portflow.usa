"use client"

import { useRef } from "react"
import { usePathname } from "next/navigation"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const EASE = "expo.out"

/**
 * The website's motion, in one place: the public site and the sign-in pages, never the dealer
 * portal or the admin console. It re-runs on every page change. Markup opts in with data
 * attributes, mostly through shared parts (PageIntro, Section, Photo, ClosingCta):
 * - `data-hero-title`  the h1; its words rise out of a mask, one after another (unmarked,
 *                      the first h1 inside a `data-hero-item` does the same)
 * - `data-hero-item`   the rest of the hero, following the title in order
 * - `data-count`       a figure that counts up from zero to its own value
 * - `data-reveal`      a block that rises in once as it enters the screen
 * - `data-stagger`     a list whose direct children rise in one after another
 * - `data-rail`        the steps rail, drawn left to right as the steps scroll in
 * - `data-step`        a step tile, set down as the rail reaches it
 * - `data-parallax`    a photo that drifts slightly slower than the page
 * Under Reduce Motion nothing moves and everything is simply there.
 */
export function SiteMotion({ children, className }: { children: React.ReactNode; className?: string }) {
  const scope = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(scope)

        // Hero: the title's words, then the line, the actions and the figures.
        // A page without a marked title animates the h1 inside its opening block instead.
        const marked = q("[data-hero-title]")[0]
        const title = marked ?? q("[data-hero-item] h1")[0]
        const hero = gsap.timeline({ defaults: { ease: EASE } })
        if (title) {
          const split = SplitText.create(title, { type: "words", mask: "words" })
          gsap.set(title, { autoAlpha: 1 })
          hero.from(split.words, { yPercent: 110, duration: 1.1, stagger: 0.07 })
        }
        hero.fromTo(
          q("[data-hero-item]"),
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09 },
          marked ? "-=0.75" : 0
        )
        for (const el of q<HTMLElement>("[data-count]")) {
          const target = Number(el.dataset.count)
          if (!Number.isFinite(target) || target < 1) continue
          // The figure sits in a styled child; count in that, so its type stays.
          const out = (el.firstElementChild as HTMLElement | null) ?? el
          const counter = { value: 0 }
          hero.to(
            counter,
            {
              value: target,
              duration: 1.2,
              ease: "power2.out",
              snap: { value: 1 },
              onUpdate: () => void (out.textContent = String(counter.value)),
            },
            "<0.05"
          )
        }

        // Blocks and lists that rise in as they reach the screen, once.
        for (const el of q("[data-reveal]")) {
          // Opacity, not visibility: content stays readable to assistive tech before it is seen.
          gsap.from(el, {
            opacity: 0,
            y: 36,
            duration: 1,
            ease: EASE,
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          })
        }
        for (const list of q("[data-stagger]")) {
          gsap.from(list.children, {
            opacity: 0,
            y: 40,
            duration: 0.9,
            ease: EASE,
            stagger: 0.08,
            scrollTrigger: { trigger: list, start: "top 82%", once: true },
          })
        }

        // Steps: the rail draws with the scroll and each tile lands as the line reaches it.
        const rail = q("[data-rail]")[0]
        const steps = q("[data-step]")
        if (rail && steps.length) {
          const trigger = rail.parentElement
          gsap.set(rail, { scaleX: 0, transformOrigin: "left center" })
          const tl = gsap.timeline({
            scrollTrigger: { trigger, start: "top 75%", end: "top 35%", scrub: 0.6 },
          })
          tl.to(rail, { scaleX: 1, ease: "none", duration: 1 }, 0)
          steps.forEach((step, i) => {
            tl.from(
              step,
              { scale: 0.4, opacity: 0, rotate: -12, ease: "back.out(2)", duration: 0.25 },
              (i / Math.max(steps.length - 1, 1)) * 0.85
            )
          })
        }

        // Photos drift a little slower than the page.
        for (const el of q("[data-parallax]")) {
          const img = el.querySelector("img")
          if (!img) continue
          gsap.fromTo(
            img,
            { yPercent: -6, scale: 1.12 },
            {
              yPercent: 6,
              scale: 1.12,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          )
        }
      })
      return () => mm.revert()
    },
    { scope, dependencies: [pathname], revertOnUpdate: true }
  )

  return (
    <div ref={scope} className={className ? `site-motion ${className}` : "site-motion"}>
      {children}
    </div>
  )
}
