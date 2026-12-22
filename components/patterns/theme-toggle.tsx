"use client"

import { useSyncExternalStore } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Icon } from "@astryxdesign/core/Icon"
import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

const noop = () => () => {}

/**
 * Switches between light and dark. Starts from the device setting; a click pins the other one.
 * Until hydration it shows the moon so server and client markup match. The D key does the same.
 */
export function ThemeToggle({ width }: { width?: "100%" }) {
  const { resolvedTheme, setTheme } = useTheme()
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  const dark = hydrated && resolvedTheme === "dark"
  const label = dark ? "Switch to light theme" : "Switch to dark theme"
  const toggle = () => setTheme(dark ? "light" : "dark")

  if (width) {
    return <Button variant="secondary" width="100%" icon={<Icon icon={dark ? SunIcon : MoonIcon} />} label={dark ? "Light theme" : "Dark theme"} onClick={toggle} />
  }
  return <Button variant="ghost" isIconOnly icon={<Icon icon={dark ? SunIcon : MoonIcon} />} label={label} tooltip={label} onClick={toggle} />
}
