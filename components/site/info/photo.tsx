import Image from "next/image"

import { cn } from "@/lib/utils"

/**
 * A calm supporting photograph: fixed aspect ratio, rounded, cropped to fill, with the logo's
 * 45 degree cut at the bottom right. Never carries text.
 */
export function Photo({
  src,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  isPriority = false,
  isCut = true,
  isParallax = true,
  className,
}: {
  src: string
  alt: string
  sizes?: string
  isPriority?: boolean
  /** Off when the photo sits inside a panel that already carries the cut. */
  isCut?: boolean
  /** The image drifts a little slower than the page (SiteMotion). Off for photos that must sit still. */
  isParallax?: boolean
  /** Aspect ratio (or a min height) and placement, for example aspect-[4/3] lg:aspect-[4/5]. */
  className?: string
}) {
  return (
    <div
      data-parallax={isParallax || undefined}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-muted",
        isCut && "cut",
        className
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={isPriority}
        className="object-cover"
      />
    </div>
  )
}
