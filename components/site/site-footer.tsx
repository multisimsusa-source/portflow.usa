import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"
import { Container } from "@/components/site/layout"
import { getContactDetails } from "@/lib/data/public"
import { legalNav, siteNav, whatsappLink } from "@/lib/site"

/** The foot of every website page: the pages set large, the rest beside them, and the name running under the window's edge. */
export async function SiteFooter() {
  const contact = await getContactDetails()
  const wa = whatsappLink(contact.whatsapp)

  return (
    <footer className="foot relative">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-12 pt-16 pb-10 md:grid-cols-12 md:gap-x-10 md:pt-20 md:pb-16">
        <VStack gap={2} hAlign="start" className="col-span-2 md:col-span-6 lg:col-span-5">
          <Heading level={2} className="text-base">
            Site
          </Heading>
          {siteNav.map((item) => (
            <Link key={item.href} href={item.href} color="primary" className="group inline-flex min-h-11 items-center">
              <span className="foot-link transition-colors group-hover:text-primary">{item.label}</span>
            </Link>
          ))}
        </VStack>
        <FooterColumn title="Dealers" className="md:col-span-3">
          <FooterLink href="/request-access">Become a dealer</FooterLink>
          <FooterLink href="/login">Portal login</FooterLink>
          {wa && (
            <FooterLink href={wa} external>
              WhatsApp
            </FooterLink>
          )}
          {contact.email && <FooterLink href={`mailto:${contact.email}`}>{contact.email}</FooterLink>}
        </FooterColumn>
        <FooterColumn title="Legal" className="md:col-span-3 lg:col-start-10">
          {legalNav.map((item) => (
            <FooterLink key={item.href} href={item.href}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>
      </Container>
      <Container className="grid gap-6 pb-10 md:grid-cols-12 md:items-end md:gap-10 md:pb-14">
        <VStack gap={3} className="md:col-span-6 lg:col-span-5">
          <Wordmark />
          <Text as="p" color="secondary" className="max-w-[36ch]">
            Port numbers for US wireless dealers, delivered to your dealer portal.
          </Text>
        </VStack>
        <Text as="p" type="supporting" className="max-w-md text-xs md:col-span-6 lg:col-start-7">
          © {new Date().getFullYear()} PortFlow USA. Not affiliated with any wireless carrier; carrier names belong to
          their owners.
        </Text>
      </Container>
      <p aria-hidden className="foot-name">
        PortFlow USA
      </p>
    </footer>
  )
}

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <VStack gap={1} hAlign="start" className={className}>
      <Heading level={2} className="mb-1 text-base">
        {title}
      </Heading>
      {children}
    </VStack>
  )
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string
  external?: boolean
  children: string
}) {
  return (
    <Link
      href={href}
      color="secondary"
      className="inline-flex min-h-11 max-w-full items-center break-all transition-colors hover:text-foreground md:min-h-9"
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </Link>
  )
}
