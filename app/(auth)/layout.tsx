import Link from "next/link"

import { Wordmark } from "@/components/patterns/wordmark"

/** Sign-in pages: one task each, nothing else on screen. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25">
          <Wordmark />
        </Link>
        <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          Back to the website
        </Link>
      </header>
      <main id="main" className="flex flex-1 justify-center px-4 pt-10 pb-16 sm:items-center sm:pt-0 sm:pb-24">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}
