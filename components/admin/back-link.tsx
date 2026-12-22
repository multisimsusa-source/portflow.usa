import { Link } from "@astryxdesign/core/Link"
import { ArrowLeftIcon } from "lucide-react"

/** "← Dealers": the way back to a list from one of its records. */
export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <span className="self-start">
      <Link href={href} color="secondary" type="supporting">
        <span className="inline-flex items-center gap-1.5">
          <ArrowLeftIcon className="size-4" aria-hidden />
          {children}
        </span>
      </Link>
    </span>
  )
}
