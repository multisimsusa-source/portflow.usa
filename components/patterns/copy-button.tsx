"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { CheckIcon, CopyIcon } from "lucide-react"

type Size = "sm" | "md" | "lg" | "xs" | "default" | "icon-sm" | "icon-xs"
type Variant = "primary" | "secondary" | "ghost" | "outline"

// Older shadcn sizes and variants still accepted, mapped onto Astryx's.
const sizeOf = (size: Size) => (size === "md" || size === "default" ? "md" : size === "lg" ? "lg" : "sm")
const variantOf = (variant: Variant) => (variant === "outline" ? "secondary" : variant)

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
  size?: Size
  variant?: Variant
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
    <>
      <Button
        label={iconOnly ? label : copied ? copiedLabel : label}
        tooltip={iconOnly ? label : undefined}
        size={sizeOf(size)}
        variant={variantOf(variant)}
        isIconOnly={iconOnly}
        icon={<Icon aria-hidden className={copied ? "size-4 text-success-ink" : "size-4"} />}
        onClick={copy}
      />
      <span className="sr-only" aria-live="polite">
        {copied ? copiedLabel : ""}
      </span>
    </>
  )
}
