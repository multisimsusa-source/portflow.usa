"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/** Copies text and says so in place, for screen readers too. */
export function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  size = "sm",
  variant = "outline",
  iconOnly = false,
}: {
  text: string | (() => string)
  label: string
  copiedLabel?: string
  size?: "xs" | "sm" | "default" | "icon-sm" | "icon-xs"
  variant?: "outline" | "ghost" | "secondary"
  iconOnly?: boolean
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(typeof text === "function" ? text() : text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const Icon = copied ? CheckIcon : CopyIcon
  return (
    <Button type="button" size={size} variant={variant} onClick={copy} aria-label={iconOnly ? label : undefined}>
      <Icon data-icon={iconOnly ? undefined : "inline-start"} className={copied ? "text-success" : undefined} />
      {!iconOnly && <span aria-live="polite">{copied ? copiedLabel : label}</span>}
      {iconOnly && copied && <span className="sr-only" aria-live="polite">{copiedLabel}</span>}
    </Button>
  )
}
