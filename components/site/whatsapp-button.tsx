import Link from "next/link"
import { MessageCircleIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { whatsappLink } from "@/lib/site"

/** Opens a WhatsApp chat with the owner; falls back to the contact page until a number is set. */
export function WhatsAppButton({
  number,
  message,
  label = "Chat on WhatsApp",
  variant = "outline",
  size = "default",
  className,
}: {
  number: string
  message?: string
  label?: string
  variant?: "default" | "outline" | "secondary"
  size?: "default" | "lg" | "sm"
  className?: string
}) {
  const href = whatsappLink(number, message)
  const classes = buttonVariants({ variant, size, className })
  if (!href) {
    return (
      <Link href="/contact" className={classes}>
        <MessageCircleIcon data-icon="inline-start" />
        Contact us
      </Link>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      <MessageCircleIcon data-icon="inline-start" />
      {label}
    </a>
  )
}
