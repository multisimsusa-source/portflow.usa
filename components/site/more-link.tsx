import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"

import { Glyph } from "@/components/patterns/glyph"
import { cn } from "@/lib/utils"

/** A standalone "read more" link with a trailing arrow, used under a section's content. */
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
      size="sm"
      className={cn("group min-h-11", className)}
    >
      <HStack as="span" gap={1.5} vAlign="center" className="inline-flex">
        {children}
        <Glyph
          name="arrowRight"
          size="sm"
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </HStack>
    </Link>
  )
}
