import { Link } from "@astryxdesign/core/Link"
import { ArrowRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** A standalone "read more" link with a trailing arrow, used under a section's content. */
export function MoreLink({ href, children, className }: { href: string; children: string; className?: string }) {
  return (
    <Link
      href={href}
      weight="semibold"
      size="sm"
      className={cn("group min-h-11 underline-offset-4 hover:underline", className)}
    >
      <span className="inline-flex items-center gap-1.5">
        {children}
        <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </span>
    </Link>
  )
}
