export const site = {
  name: "PortFlow USA",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Port numbers for US wireless dealers. Choose the carrier and area code, and every number comes with its account number and PIN.",
}

/** Every carrier and its price, in the home page's rate card. */
export const carriersLink = { href: "/#carriers", label: "Carriers" } as const

/** The page links after Carriers, in header order. */
export const pageNav = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

export const siteNav = [carriersLink, ...pageNav] as const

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
