"use client"

import { useLayoutEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { gsap } from "gsap"

import { masked, readLines, splitWords } from "@/components/site/motion/split-text"

/** Strong ease out, the curve of --ease-site. */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

/**
 * The website's motion, in one place: the public site and the sign-in pages, never the dealer
 * portal or the admin console. It starts again on every page change. Markup opts in with data
 * attributes, mostly through shared parts (PageIntro, Section, Photo, ClosingCta):
 * - `data-hero-title`  the h1; its words rise out of a mask, one after another (unmarked,
 *                      the first h1 inside a `data-hero-item` does the same)
 * - `data-hero-item`   the rest of the hero, following the title in order
 * - `data-line`        inside the title: a line set by hand, risen whole (keeps a gradient intact)
 * - `data-reveal`      a block that rises in once as it enters the screen
 * - `data-stagger`     a list whose direct children rise in one after another
 * - `data-split-title` a section's title; its lines rise out of a mask as it comes up (SectionTitle)
 * - `data-scrub-text`  a sentence whose words light up in reading order with the scroll
 * - `data-hero-photo`  the hero's photograph, which grows and dims as the page leaves it
 * - `data-parallax`    a photo that drifts slightly slower than the page
 * - `data-grow`        a panel that grows to full size as it comes into view
 * Large buttons also lean a few pixels towards a mouse (the magnetic pull), and panels marked
 * `data-spot`, and every `.site-panel`, carry a light that follows it.
 *
 * Built to cost nothing while pages change: only the hero is touched then. Everything below waits
 * until it is about a screen away, and is prepared there, out of sight. Entrances are Web
 * Animations (transform and opacity), so they keep running while the page is busy and leave no
 * styles behind; what follows the scroll is CSS (view timelines, app/styles/site-inner.css).
 * Under Reduce Motion nothing moves and everything is simply there.
 */
export function SiteMotion({ children, className }: { children: React.ReactNode; className?: string }) {
  const scope = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useLayoutEffect(() => {
    const root = scope.current!
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    let stop: (() => void) | undefined
    const start = () => {
      stop?.()
      stop = undefined
      if (reduce.matches) return
      const parts = [openHero(root), revealOnScroll(root), window.matchMedia("(hover: hover) and (pointer: fine)").matches && followMouse(root)]
      stop = () => parts.forEach((end) => end && end())
    }
    start()
    reduce.addEventListener("change", start)
    return () => {
      reduce.removeEventListener("change", start)
      stop?.()
    }
  }, [pathname])

  return (
    <div ref={scope} className={className ? `site-motion ${className}` : "site-motion"}>
      {children}
    </div>
  )
}

/** Holds its first frame until it is played, and lets go of the element when it ends. */
function enter(el: Element, from: Keyframe, duration: number, delay = 0) {
  return el.animate([from, { transform: "none", opacity: 1 }], { duration, delay, easing: EASE, fill: "backwards" })
}

/** The page's opening: the title out of its mask, then the line, the actions and the figures. */
function openHero(root: HTMLElement) {
  const marked = root.querySelector<HTMLElement>("[data-hero-title]")
  const title = marked ?? root.querySelector<HTMLElement>("[data-hero-item] h1")
  const items = root.querySelectorAll<HTMLElement>("[data-hero-item]")
  const running: Animation[] = []
  let undo: (() => void) | undefined
  if (title) {
    let lines: ArrayLike<Element> = title.querySelectorAll("[data-line]")
    const byHand = lines.length > 0
    if (!byHand) {
      const words: Element[] = []
      undo = splitWords(title, (word) => {
        const mask = masked(word, "inline-block")
        words.push(mask.firstElementChild!)
        return mask
      })
      lines = words
    }
    Array.from(lines).forEach((line, i) =>
      running.push(enter(line, { transform: "translateY(112%)", opacity: 1 }, byHand ? 1200 : 1100, i * (byHand ? 110 : 60)))
    )
    title.style.visibility = "visible"
  }
  // The way on is there while the title is still settling: nobody waits for a button.
  items.forEach((item, i) => {
    running.push(enter(item, { transform: "translateY(20px)", opacity: 0 }, 900, (marked ? 380 : 0) + i * 80))
    item.style.visibility = "visible"
  })
  for (const photo of root.querySelectorAll("[data-hero-photo]")) running.push(enter(photo, { transform: "scale(1.18)", opacity: 1 }, 1800))
  return () => {
    running.forEach((animation) => animation.cancel())
    if (title?.isConnected) undo?.()
  }
}

type Waiting = { width: number; animations: Animation[]; undo?: () => void }

/**
 * Blocks, lists and titles that rise in as they reach the screen, once. One observer prepares each
 * a screen ahead, the other plays it. Both areas run on above the screen without end, so a jump
 * past something counts as having reached it. Anything already on screen (a link to #carriers, a
 * restored scroll position) stays put: moving it then would blink, and would slide a button out
 * from under a click.
 */
function revealOnScroll(root: HTMLElement) {
  const waiting = new Map<Element, Waiting>()
  const isBelow = (el: Element) => el.getBoundingClientRect().top > window.innerHeight

  const prepare = (el: HTMLElement, lines: string[] | null) => {
    const item: Waiting = { width: el.clientWidth, animations: [] }
    if (el.dataset.splitTitle !== undefined && lines) {
      const nodes = Array.from(el.childNodes)
      const boxes = lines.map((line) => masked(line, "block"))
      el.replaceChildren(...boxes)
      item.undo = () => el.replaceChildren(...nodes)
      item.animations = boxes.map((box, i) => {
        const line = box.firstElementChild as HTMLElement
        line.style.transformOrigin = "left bottom"
        return enter(line, { transform: "translateY(105%) rotate(2.5deg)", opacity: 1 }, 1150, i * 110)
      })
    } else {
      const parts = el.dataset.stagger === undefined ? [el] : Array.from(el.children)
      item.animations = parts.map((part, i) => enter(part, { transform: "translateY(36px)", opacity: 0 }, 950, i * 80))
    }
    item.animations.forEach((animation) => animation.pause())
    waiting.set(el, item)
    arrive.observe(el)
  }

  const near = new IntersectionObserver(
    (entries) => {
      const found = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement)
      found.forEach((el) => near.unobserve(el))
      // Every read first, then every write.
      const ready = found.filter(isBelow).map((el) => [el, el.dataset.splitTitle === undefined ? null : readLines(el)] as const)
      for (const [el, lines] of ready) {
        if (el.dataset.scrubText !== undefined) lightWords(el)
        else prepare(el, lines)
      }
    },
    { rootMargin: "1000000px 0px 100% 0px" }
  )

  const arrive = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const item = waiting.get(target)
        if (!isIntersecting || !item) continue
        arrive.unobserve(target)
        // The window changed since the lines were measured: the title is simply set again, whole.
        if (item.undo && target.clientWidth !== item.width) {
          settle(target, item)
          continue
        }
        item.animations.forEach((animation) => animation.play())
        if (item.undo) item.animations.at(-1)?.finished.then(() => settle(target, item), () => {})
      }
    },
    { rootMargin: "1000000px 0px -13% 0px" }
  )

  /** Back to how React rendered it: no wrappers, no animations. */
  const settle = (el: Element, item: Waiting) => {
    if (!waiting.delete(el)) return
    item.animations.forEach((animation) => animation.cancel())
    if (el.isConnected) item.undo?.()
  }

  const undoWords: (() => void)[] = []
  const lightWords = (el: HTMLElement) => {
    const words: HTMLElement[] = []
    undoWords.push(
      splitWords(el, (word) => {
        const span = document.createElement("span")
        span.textContent = word
        words.push(span)
        return span
      })
    )
    // Where each word starts in the sentence's stretch of scroll, 0 to 1 (.scrub-word).
    words.forEach((word, i) => {
      word.className = "scrub-word"
      word.style.setProperty("--at", String(i / (words.length + 4)))
    })
  }

  let isStopped = false
  // Lines are measured in the real typeface.
  document.fonts.ready.then(() => {
    if (isStopped) return
    for (const el of root.querySelectorAll("[data-reveal], [data-stagger], [data-split-title], [data-scrub-text]")) near.observe(el)
  })
  return () => {
    isStopped = true
    near.disconnect()
    arrive.disconnect()
    for (const [el, item] of waiting) settle(el, item)
    if (root.isConnected) undoWords.forEach((undo) => undo())
  }
}

/** With a mouse only: large buttons are drawn towards the pointer and spring back when it leaves. */
function followMouse(root: HTMLElement) {
  let held: { button: Element; x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null = null
  const release = () => {
    if (held) gsap.to(held.button, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true })
    held = null
  }
  const move = (e: PointerEvent) => {
    const target = e.target as Element
    const spot = target.closest<HTMLElement>("[data-spot], .site-panel")
    const button = target.closest('.astryx-button[data-size="lg"]')
    // Both boxes are read before anything is written.
    const panel = spot?.getBoundingClientRect()
    const box = button?.getBoundingClientRect()
    if (spot && panel) {
      spot.style.setProperty("--spot-x", `${e.clientX - panel.left}px`)
      spot.style.setProperty("--spot-y", `${e.clientY - panel.top}px`)
    }
    if (held && button !== held.button) release()
    if (!button || !box) return
    if (!held) {
      gsap.killTweensOf(button)
      const to = { duration: 0.5, ease: "power3.out" }
      held = { button, x: gsap.quickTo(button, "x", to), y: gsap.quickTo(button, "y", to) }
    }
    // Measured from where the button rests, not from where the pull has it now, or it would shiver.
    const restX = box.left + box.width / 2 - Number(gsap.getProperty(button, "x"))
    const restY = box.top + box.height / 2 - Number(gsap.getProperty(button, "y"))
    held.x((e.clientX - restX) * 0.18)
    held.y((e.clientY - restY) * 0.3)
  }
  root.addEventListener("pointermove", move, { passive: true })
  root.addEventListener("pointerleave", release)
  return () => {
    root.removeEventListener("pointermove", move)
    root.removeEventListener("pointerleave", release)
    if (held) {
      gsap.killTweensOf(held.button)
      gsap.set(held.button, { clearProps: "transform" })
    }
  }
}
