"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/**
 * A silent looping film behind a section. The still paints first (and is all there is under
 * Reduce Motion, with data saver on, or without script); the film for the screen's shape loads
 * after the page, fades in once it can play, and stops whenever it is off screen.
 */
export function AmbientVideo({ name, className, isPriority = false }: { name: string; className?: string; isPriority?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const shape = window.matchMedia("(orientation: portrait)").matches ? "m" : "d"
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return video.pause()
      if (!video.src) video.src = `/video/${name}-${shape}.mp4`
      // Autoplay can be refused (low power mode): the still simply stays.
      video.play().catch(() => {})
    })
    seen.observe(video)
    return () => seen.disconnect()
  }, [name])

  return (
    <div aria-hidden className={cn("overflow-hidden", className)}>
      <picture>
        <source media="(orientation: portrait)" srcSet={`/video/${name}-m.jpg`} />
        <img src={`/video/${name}-d.jpg`} alt="" fetchPriority={isPriority ? "high" : undefined} loading={isPriority ? "eager" : "lazy"} className="absolute inset-0 size-full object-cover object-bottom" />
      </picture>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        onPlaying={(e) => e.currentTarget.setAttribute("data-on", "")}
        className="film-fade absolute inset-0 size-full object-cover object-bottom"
      />
    </div>
  )
}
