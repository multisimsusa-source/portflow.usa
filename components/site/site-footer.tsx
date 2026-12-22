import Link from "next/link"

import { Wordmark } from "@/components/patterns/wordmark"
import { getContactDetails } from "@/lib/data/public"
import { legalNav, siteNav, whatsappLink } from "@/lib/site"

export async function SiteFooter() {
  const contact = await getContactDetails()
  const wa = whatsappLink(contact.whatsapp)
  const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground"

  return (
    <footer className="border-t bg-canvas">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div className="flex flex-col gap-3">
          <Wordmark />
          <p className="max-w-[32ch] text-sm text-muted-foreground">
            Port numbers for US wireless dealers, delivered to your dealer portal.
          </p>
        </div>
        <FooterColumn title="Site">
          {siteNav.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </FooterColumn>
        <FooterColumn title="Dealers">
          <Link href="/request-access" className={linkClass}>
            Become a dealer
          </Link>
          <Link href="/login" className={linkClass}>
            Portal login
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className={linkClass}>
              WhatsApp
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className={linkClass}>
              {contact.email}
            </a>
          )}
        </FooterColumn>
        <FooterColumn title="Legal">
          {legalNav.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </FooterColumn>
      </div>
      <div className="mx-auto max-w-6xl border-t px-5 py-6 text-xs text-muted-foreground md:px-8">
        © {new Date().getFullYear()} Portflow USA. Not affiliated with any wireless carrier; carrier names belong to their owners.
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      {children}
    </div>
  )
}
