import { Heading } from "@astryxdesign/core/Heading"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"
import { Container } from "@/components/site/layout"
import { getContactDetails } from "@/lib/data/public"
import { legalNav, siteNav, whatsappLink } from "@/lib/site"

export async function SiteFooter() {
  const contact = await getContactDetails()
  const wa = whatsappLink(contact.whatsapp)

  return (
    <footer className="border-t">
      <Container className="grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <VStack gap={3}>
          <Wordmark />
          <Text as="p" type="supporting" className="max-w-[32ch]">
            Port numbers for US wireless dealers, delivered to your dealer
            portal.
          </Text>
        </VStack>
        <FooterColumn title="Site">
          {siteNav.map((item) => (
            <FooterLink key={item.href} href={item.href}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>
        <FooterColumn title="Dealers">
          <FooterLink href="/request-access">Become a dealer</FooterLink>
          <FooterLink href="/login">Portal login</FooterLink>
          {wa && (
            <FooterLink href={wa} external>
              WhatsApp
            </FooterLink>
          )}
          {contact.email && (
            <FooterLink href={`mailto:${contact.email}`}>
              {contact.email}
            </FooterLink>
          )}
        </FooterColumn>
        <FooterColumn title="Legal">
          {legalNav.map((item) => (
            <FooterLink key={item.href} href={item.href}>
              {item.label}
            </FooterLink>
          ))}
        </FooterColumn>
      </Container>
      <Container>
        <VStack className="border-t py-6">
          <Text as="p" type="supporting" className="text-xs">
            © {new Date().getFullYear()} Portflow USA. Not affiliated with any
            wireless carrier; carrier names belong to their owners.
          </Text>
        </VStack>
      </Container>
    </footer>
  )
}

function FooterColumn({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <VStack hAlign="start" className="gap-2.5">
      <Heading level={2} className="text-sm">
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
      size="sm"
      className="-my-1.5 inline-block py-1.5 transition-colors hover:text-foreground"
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </Link>
  )
}
