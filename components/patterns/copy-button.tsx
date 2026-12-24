"use client"

import { useRef, useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Icon } from "@astryxdesign/core/Icon"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { CheckIcon, CopyIcon } from "lucide-react"

import { useNotify } from "@/components/patterns/notify"

type Size = "sm" | "md" | "lg" | "xs" | "default" | "icon-sm" | "icon-xs"
type Variant = "primary" | "secondary" | "ghost" | "outline"

// Older shadcn sizes and variants still accepted, mapped onto Astryx's.
const sizeOf = (size: Size) => (size === "md" || size === "default" ? "md" : size === "lg" ? "lg" : "sm")
const variantOf = (variant: Variant) => (variant === "outline" ? "secondary" : variant)

/**
 * Copies text and says so in place (the icon turns to a check, announced for screen readers).
 * With `done`, a toast also names what was copied ("Copied 12 phone numbers"); repeated copies
 * update one toast. A refused clipboard (old browser, no permission) says what to do instead
 * of failing silently. The toast never repeats the copied text: it may hold PINs.
 */
export function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  done,
  size = "sm",
  variant = "outline",
  iconOnly = false,
  isDisabled = false,
}: {
  text: string | (() => string)
  label: string
  copiedLabel?: string
  /** What the success toast says. Omit for the in-place check only. */
  done?: string
  size?: Size
  variant?: Variant
  iconOnly?: boolean
  isDisabled?: boolean
}) {
  const notify = useNotify()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text)
    } catch {
      notify.error("Copy was blocked by the browser. Download Excel or CSV, or select the text and copy it.", { id: "copy" })
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1600)
    if (done) notify.success(done, { id: "copy" })
  }

  return (
    <>
      <Button
        label={iconOnly ? label : copied ? copiedLabel : label}
        tooltip={iconOnly ? label : undefined}
        size={sizeOf(size)}
        variant={variantOf(variant)}
        isIconOnly={iconOnly}
        icon={<Icon icon={copied ? CheckIcon : CopyIcon} size="sm" className={copied ? "text-success-ink" : undefined} />}
        isDisabled={isDisabled}
        onClick={copy}
      />
      <VisuallyHidden aria-live="polite">{copied ? copiedLabel : ""}</VisuallyHidden>
    </>
  )
}
