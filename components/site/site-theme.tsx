"use client"

import { Theme } from "@astryxdesign/core/theme"

import { defaultThemeSlug, themes } from "@/astryx-themes"
import { cn } from "@/lib/utils"

/**
 * The public website's look: always dark, with the gradients, glows and depth named under
 * `.site` in app/globals.css. The portal and the console share its world in light and dark
 * (ConsoleFrame, `.console`).
 */
export function SiteTheme({
  children,
  isPage = true,
}: {
  children: React.ReactNode
  /** Off for a sample inside another page (/admin/design), so that page keeps its own ground. */
  isPage?: boolean
}) {
  return (
    <div className={cn("site dark font-sans", isPage && "site-page")}>
      <Theme theme={themes[defaultThemeSlug]} mode="dark">
        {children}
      </Theme>
    </div>
  )
}
