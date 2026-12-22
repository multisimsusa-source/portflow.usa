import Link from "next/link"
import { LogOutIcon } from "lucide-react"

import { AdminMobileNav, AdminSidebar, type NavCounts } from "@/components/admin/admin-nav"
import { Wordmark } from "@/components/patterns/wordmark"
import { Button } from "@/components/ui/button"
import { signOut } from "@/lib/actions/auth"

/** Owner and agent console: dense controls, a fixed sidebar on desktop, a sheet on phones. */
export function AdminShell({
  owner,
  name,
  counts,
  children,
}: {
  owner: boolean
  name: string
  counts: NavCounts
  children: React.ReactNode
}) {
  const account = (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{name}</span>
        <span className="text-xs text-muted-foreground">{owner ? "Owner" : "Agent"}</span>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Sign out" title="Sign out">
          <LogOutIcon />
        </Button>
      </form>
    </div>
  )

  return (
    <div className="admin-density flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 border-r bg-card p-4 lg:flex">
        <Link href={owner ? "/admin" : "/admin/queue"} className="px-1.5 py-1">
          <Wordmark compact />
          <span className="sr-only">Console home</span>
        </Link>
        <AdminSidebar owner={owner} counts={counts} />
        <div className="mt-auto border-t pt-4">{account}</div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card px-3 lg:hidden">
          <AdminMobileNav owner={owner} counts={counts} footer={account} />
          <Wordmark compact />
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
