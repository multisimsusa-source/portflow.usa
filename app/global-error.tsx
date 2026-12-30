"use client"

import "./globals.css"
import "./styles/index.css"
import { ThemeProvider } from "@/components/theme-provider"
import { ErrorView } from "@/components/site/error-view"

/**
 * The last resort, when the root layout itself fails: it replaces the whole document, so it
 * brings its own <html>, styles and theme.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <head>
        <title>Something went wrong | PortFlow USA</title>
      </head>
      <body className="min-h-dvh">
        <ThemeProvider>
          <ErrorView error={error} retry={retry} />
        </ThemeProvider>
      </body>
    </html>
  )
}
