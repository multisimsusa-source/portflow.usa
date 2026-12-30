import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"

import { Glyph } from "@/components/patterns/glyph"
import { cn } from "@/lib/utils"

/** A standalone "read more" link with its arrow on a lit tile, used under a section's content. */
export function MoreLink({
  href,
  children,
  className,
}: {
  href: string
  children: string
  className?: string
}) {
  return (
    <Link
      href={href}
      weight="semibold"
      className={cn("group min-h-11", className)}
    >
      <HStack as="span" gap={3} vAlign="center" className="inline-flex">
        {children}
        <span aria-hidden className="more-arrow cut-xs grid size-8 place-items-center rounded-sm">
          <Glyph name="arrowRight" size="sm" />
        </span>
      </HStack>
    </Link>
  )
}
