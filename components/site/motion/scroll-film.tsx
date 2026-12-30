"use client"

import { useRef } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

import { Container } from "@/components/site/layout"
import { drawLabelRows } from "@/components/site/motion/film-labels"
import { masked, splitWords } from "@/components/site/motion/split-text"
import type { FilmNews, FilmStart, FilmState } from "@/components/site/motion/film-worker"

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** One caption and the stretch of the film (0 to 1) it holds. */
export type FilmScene = { title: string; body: string; from: number; to: number }

/**
 * A film the reader plays by scrolling: the section holds still while the scene runs forward and
 * back with the page, and each caption rises, holds and leaves over its own stretch.
 * The picture is drawn live (film-scene.ts), so every scroll position has its own sharp frame. It is
 * built and drawn in a worker, made ready while the reader is still on the opening screen; one who
 * gets here first finds the stage lit, and the film fades up at the place they have reached.
 * A device without real 3D graphics gets the recorded film instead. Under Reduce Motion, or
 * without script, it is the last still with the captions listed beside it (.film in app/globals.css).
 */
export function ScrollFilm({ name, still, title, scenes }: { name: string; still: string; title: string; scenes: FilmScene[] }) {
  const root = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const screen = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = root.current!
        const progress: Progress = { target: 0, tell: () => {} }
        const film = new AbortController()
        const begin = () =>
          void playLive(el, screen.current!, progress, film.signal).catch(() => {
            if (!film.signal.aborted) playRecorded(name, video.current!, progress, film.signal)
          })
        beginEarly(el, begin, film.signal)

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.3, onUpdate: (self) => progress.tell((progress.target = self.progress)) },
        })
        const undo: (() => void)[] = []
        el.querySelectorAll<HTMLElement>("[data-scene]").forEach((node, i) => {
          const scene = scenes[i]!
          const words: Element[] = []
          undo.push(
            splitWords(node.querySelector("h3")!, (word) => {
              const mask = masked(word, "inline-block")
              words.push(mask.firstElementChild!)
              return mask
            })
          )
          const body = node.querySelector("p")!
          tl.set(node, { autoAlpha: 1 }, scene.from)
            .from(words, { yPercent: 115, rotate: 4, duration: 0.06, stagger: 0.012, ease: "power3.out" }, scene.from)
            .from(body, { opacity: 0, y: 28, duration: 0.05, ease: "power2.out" }, scene.from + 0.03)
          if (i < scenes.length - 1) {
            tl.to(words, { yPercent: -115, duration: 0.05, stagger: 0.008, ease: "power2.in" }, scene.to - 0.06)
              .to(body, { opacity: 0, y: -28, duration: 0.04, ease: "power2.in" }, scene.to - 0.05)
              .set(node, { autoAlpha: 0 }, scene.to + 0.01)
          }
        })
        // The timeline is one unit long, so a scene's place is its share of the scroll.
        tl.set({}, {}, 1)

        return () => {
          film.abort()
          undo.forEach((put) => put())
        }
      })
      return () => mm.revert()
    },
    { scope: root }
  )

  return (
    <section ref={root} className="film relative">
      <VisuallyHidden as="h2">{title}</VisuallyHidden>
      <div className="film-stage">
        <div ref={screen} aria-hidden className="film-screen">
          <picture>
            <source media="(orientation: portrait)" srcSet={`/video/${still}-m.jpg`} />
            <img src={`/video/${still}-d.jpg`} alt="" loading="lazy" className="film-still absolute inset-0 size-full object-cover" />
          </picture>
          <video ref={video} muted playsInline preload="none" tabIndex={-1} className="film-fade absolute inset-0 size-full object-cover" />
        </div>
        <Container className="film-captions">
          {scenes.map((scene) => (
            <div key={scene.title} data-scene className="film-scene">
              <Heading level={3} className="heading-display">
                {scene.title}
              </Heading>
              <div className="max-w-measure-lead pt-4 md:pt-6">
                <Text as="p" className="text-lg leading-relaxed md:text-2xl md:leading-relaxed">
                  {scene.body}
                </Text>
              </div>
            </div>
          ))}
        </Container>
      </div>
    </section>
  )
}

type Progress = { target: number; tell: (u: number) => void }

/** Resolves when the page has a moment to spare, or after `timeout` whatever happens. */
const idle = (timeout: number) =>
  new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout }) : setTimeout(done, 50)))

/**
 * Starts the film once the page's own entrance is over and the browser is idle, or at once when the
 * reader is already on the way to it. With data saver on it waits until they are.
 */
function beginEarly(el: HTMLElement, begin: () => void, signal: AbortSignal) {
  let hasBegun = false
  const once = () => {
    if (hasBegun || signal.aborted) return
    hasBegun = true
    near.disconnect()
    clearTimeout(settled)
    begin()
  }
  const near = new IntersectionObserver(([entry]) => entry?.isIntersecting && once(), { rootMargin: "150% 0px" })
  near.observe(el)
  const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  const settled = saver ? undefined : setTimeout(() => void idle(3000).then(once), 2200)
  signal.addEventListener("abort", () => {
    near.disconnect()
    clearTimeout(settled)
  })
}

/** Hands a canvas to the film's worker, then only tells it where the reader is. Rejects when it can't draw. */
async function playLive(el: HTMLElement, screen: HTMLElement, progress: Progress, signal: AbortSignal) {
  if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) throw new Error("No drawing off the page")
  const isPhone = Math.min(window.innerWidth, window.innerHeight) < 700
  const labels = await drawLabelRows(getComputedStyle(el).fontFamily, isPhone ? 256 : 384, () => idle(60))
  if (signal.aborted) return

  // A canvas can be handed over once, so each start makes its own.
  const canvas = document.createElement("canvas")
  canvas.className = "film-fade absolute inset-0 size-full"
  screen.append(canvas)
  const worker = new Worker(new URL("./film-worker.ts", import.meta.url), { type: "module" })
  const tell = (news: Partial<FilmState>) => worker.postMessage(news)
  const life = new AbortController()
  const end = () => {
    life.abort()
    progress.tell = () => {}
    worker.terminate()
    canvas.remove()
  }
  signal.addEventListener("abort", end, { signal: life.signal })

  const offscreen = canvas.transferControlToOffscreen()
  const state: FilmState = {
    u: progress.target,
    x: 0,
    y: 0,
    isSeen: false,
    width: screen.clientWidth,
    height: screen.clientHeight,
    ratio: Math.min(window.devicePixelRatio, 2),
  }
  worker.postMessage({ canvas: offscreen, labels, isPhone, state } satisfies FilmStart, [offscreen, ...labels])

  progress.tell = (u) => tell({ u })
  const seen = new IntersectionObserver(([entry]) => tell({ isSeen: !!entry?.isIntersecting }), { rootMargin: "10% 0px" })
  seen.observe(el)
  const sized = new ResizeObserver(() => tell({ width: screen.clientWidth, height: screen.clientHeight }))
  sized.observe(screen)
  life.signal.addEventListener("abort", () => {
    seen.disconnect()
    sized.disconnect()
  })
  const lean = (e: PointerEvent) => {
    if (e.pointerType === "mouse") tell({ x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 })
  }
  el.addEventListener("pointermove", lean, { passive: true, signal: life.signal })

  await new Promise<void>((ready, fail) => {
    worker.onmessage = ({ data }: MessageEvent<FilmNews>) => (data === "ready" ? ready() : fail(new Error("No 3D graphics")))
    worker.onerror = () => fail(new Error("The film's worker stopped"))
  }).catch((error) => {
    end()
    throw error
  })
  canvas.dataset.on = ""
}

/** The fallback: the same film as a video, fetched whole so a seek never waits on the network. */
function playRecorded(name: string, film: HTMLVideoElement, progress: Progress, signal: AbortSignal) {
  let url = ""
  let shown = -1
  const seek = () => {
    if (film.readyState < 2 || film.seeking) return
    const now = film.currentTime
    const next = now + (progress.target * (film.duration - 0.04) - now) * 0.35
    if (Math.abs(next - shown) < 0.008) return
    shown = next
    film.currentTime = next
    film.dataset.on = ""
  }
  // Safari shows no frame until a video has played once.
  const prime = () => void film.play().then(() => film.pause()).catch(() => {})
  film.addEventListener("loadedmetadata", prime, { once: true })
  gsap.ticker.add(seek)
  const shape = window.matchMedia("(orientation: portrait)").matches ? "m" : "d"
  fetch(`/video/${name}-${shape}.mp4`, { signal })
    .then(async (res) => {
      if (!res.ok) return
      url = URL.createObjectURL(await res.blob())
      if (signal.aborted) return URL.revokeObjectURL(url)
      film.src = url
      film.load()
    })
    // Left the page, or offline: the still stays.
    .catch(() => {})

  signal.addEventListener("abort", () => {
    gsap.ticker.remove(seek)
    film.removeEventListener("loadedmetadata", prime)
    film.removeAttribute("src")
    film.load()
    if (url) URL.revokeObjectURL(url)
  })
}
