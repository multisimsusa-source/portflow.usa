import type { Metadata, Viewport } from "next"
import { Outfit, Roboto_Mono } from "next/font/google"

import "./globals.css"
import "./styles/index.css"
import { ThemeProvider } from "@/components/theme-provider"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"
import { TopLoadBar } from "@/components/patterns/top-load-bar"

// Outfit for words, on the website, the portal and the console alike; Roboto Mono
// for every number a dealer reads, compares or copies.
const sans = Outfit({
  subsets: ["latin"],
  variable: "--font-brand",
})

const mono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-brand-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: port numbers for dealers`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfeff" }, // design-check-ignore: browser chrome cannot read CSS variables
    { media: "(prefers-color-scheme: dark)", color: "#0b1116" }, // design-check-ignore: browser chrome cannot read CSS variables
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", sans.variable, mono.variable)}
    >
      <body className="min-h-dvh">
        <ThemeProvider>
          <TopLoadBar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
