import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** "21-40 of 132" with previous and next links that keep the other query parameters. */
export function Pager({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  if (total <= pageSize) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const last = Math.ceil(total / pageSize)
  const link = (target: number, disabled: boolean, label: string, icon: React.ReactNode) =>
    disabled ? (
      <span aria-disabled className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none opacity-50")}>
        {icon}
        <span className="sr-only">{label}</span>
      </span>
    ) : (
      <Link href={href(target)} className={buttonVariants({ variant: "outline", size: "sm" })} aria-label={label}>
        {icon}
      </Link>
    )
  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-4">
      <p className="num text-sm text-muted-foreground">
        {from}-{to} of {total}
      </p>
      <div className="flex gap-2">
        {link(page - 1, page <= 1, "Previous page", <ChevronLeftIcon />)}
        {link(page + 1, page >= last, "Next page", <ChevronRightIcon />)}
      </div>
    </nav>
  )
}

export const pageOf = (value: string | undefined) => Math.max(1, Number.parseInt(value ?? "1", 10) || 1)
