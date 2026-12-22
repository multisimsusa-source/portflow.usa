import Image from "next/image"

import { cn } from "@/lib/utils"

/** A calm supporting photograph: fixed aspect ratio, rounded, cropped to fill. Never carries text. */
export function Photo({
  src,
  alt,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  isPriority = false,
  className,
}: {
  src: string
  alt: string
  sizes?: string
  isPriority?: boolean
  /** Aspect ratio (or a min height) and placement, for example aspect-[4/3] lg:aspect-[4/5]. */
  className?: string
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl bg-muted", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={isPriority} className="object-cover" />
    </div>
  )
}
