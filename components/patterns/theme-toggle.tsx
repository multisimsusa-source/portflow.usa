"use client"

import { useSyncExternalStore } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Icon } from "@astryxdesign/core/Icon"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

const noop = () => () => {}

/**
 * Both glyphs are drawn and the theme class (set before paint) shows the right one, so the
 * icon is correct from the first frame, before hydration: the moon in light, the sun in dark.
 */
const glyph = (
  <>
    <Icon icon={MoonIcon} className="dark:hidden" />
    <Icon icon={SunIcon} className="hidden dark:inline" />
  </>
)

/**
 * Switches between light and dark. Starts from the device setting; a click pins the other one.
 * The words wait for hydration so server and client markup match. The D key does the same.
 */
export function ThemeToggle({ width }: { width?: "100%" }) {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  const dark = hydrated && resolvedTheme === "dark"
  const label = dark ? "Switch to light theme" : "Switch to dark theme"
  const toggle = () => setTheme(dark ? "light" : "dark")

  if (width) {
    return <Button variant="secondary" width="100%" icon={glyph} label={dark ? "Light theme" : "Dark theme"} onClick={toggle} />
  }
  return <Button variant="ghost" isIconOnly icon={glyph} label={label} tooltip={label} onClick={toggle} />
}
