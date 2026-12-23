import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"

import { Glyph } from "@/components/patterns/glyph"
import { whatsappLink } from "@/lib/site"

type Variant = "primary" | "secondary" | "ghost"
type Size = "sm" | "md" | "lg"
// Older call sites still pass the shadcn names; map them onto Astryx's.
const variants: Record<string, Variant> = {
  default: "primary",
  outline: "secondary",
  secondary: "secondary",
}
const sizes: Record<string, Size> = { default: "md" }

/** Opens a WhatsApp chat with the owner; falls back to the contact page until a number is set. */
export function WhatsAppButton({
  number,
  message,
  label = "Chat on WhatsApp",
  variant = "secondary",
  size = "md",
  className,
}: {
  number: string
  message?: string
  label?: string
  variant?: Variant | "default" | "outline"
  size?: Size | "default"
  /** Placement only (for example self-start); the button itself takes no classes. */
  className?: string
}) {
  const href = whatsappLink(number, message)
  const v = variants[variant] ?? (variant as Variant)
  const s = sizes[size] ?? (size as Size)
  const icon = <Glyph name="whatsapp" size="sm" />
  const button = href ? (
    <Button
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      variant={v}
      size={s}
      icon={icon}
      label={label}
    />
  ) : (
    <Button
      href="/contact"
      variant={v}
      size={s}
      icon={icon}
      label="Contact us"
    />
  )
  return className ? (
    <HStack as="span" className={className}>
      {button}
    </HStack>
  ) : (
    button
  )
}
