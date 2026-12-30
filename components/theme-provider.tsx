"use client"

import * as React from "react"
import NextLink from "next/link"
import { LinkProvider } from "@astryxdesign/core/Link"
import { Theme } from "@astryxdesign/core/theme"
import { LayerProvider } from "@astryxdesign/core/Layer"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

import { defaultThemeSlug, themes } from "@/astryx-themes"

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      // Dark first, like the website; anyone can switch to light and it is remembered.
      // The class drives the app's own tokens; data-theme drives Astryx's light-dark() tokens.
      attribute={["class", "data-theme"]}
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ThemeHotkey />
      <AstryxTheme>{children}</AstryxTheme>
    </NextThemesProvider>
  )
}

const noop = () => () => {}

/** Astryx hands links both `to` and `href`; Next's Link only needs `href`. */
function AppLink(props: React.ComponentProps<typeof NextLink> & { to?: unknown }) {
  const rest = { ...props }
  delete rest.to
  return <NextLink {...rest} />
}

/**
 * Astryx follows the same light or dark choice as the rest of the app. Until
 * hydration it stays on "system" so server and client markup match; the
 * data-theme next-themes puts on <html> already sets the right scheme for paint.
 */
function AstryxTheme({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme()
  const hydrated = React.useSyncExternalStore(noop, () => true, () => false)
  const mode = hydrated && (resolvedTheme === "dark" || resolvedTheme === "light") ? resolvedTheme : "system"
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <LinkProvider component={AppLink}>
        <LayerProvider toast={{ position: "bottomEnd" }}>{children}</LayerProvider>
      </LinkProvider>
    </Theme>
  )
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}

export { ThemeProvider }
