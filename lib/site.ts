export const site = {
  name: "Portflow USA",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Port numbers for US wireless dealers: phone number, account number and PIN for every line, in the area code you choose, delivered to your dealer portal.",
}

export const siteNav = [
  { href: "/#carriers", label: "Carriers" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

export const legalNav = [
  { href: "/terms", label: "Terms of service" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/refund-policy", label: "Refund policy" },
] as const

/** A wa.me link for a number in any format, with an optional prefilled message. */
export function whatsappLink(number: string, text?: string) {
  const digits = number.replace(/\D/g, "")
  if (!digits) return null
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`
}
