import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Container } from "@/components/site/layout"
import { cn } from "@/lib/utils"

/** One site section: shared container, rhythm and an h2 that names the section. */
export function Section({
  id,
  title,
  intro,
  children,
  className,
  band = false,
  reveal = true,
}: {
  id?: string
  title?: string
  intro?: string
  children: React.ReactNode
  className?: string
  band?: boolean
  /** Rise in as it reaches the screen (SiteMotion). Off where the page marks its own parts. */
  reveal?: boolean
}) {
  return (
    <section
      id={id}
      data-band={band || undefined}
      className={cn(
        "scroll-mt-20 py-20 md:py-28",
        band && "border-y bg-canvas",
        className
      )}
    >
      <Container data-reveal={reveal || undefined}>
        {title && (
          <VStack gap={4} className="mb-12 max-w-measure-body md:mb-16">
            <SectionTitle>{title}</SectionTitle>
            {intro && (
              <Text
                as="p"
                color="secondary"
                className="text-lg leading-relaxed"
              >
                {intro}
              </Text>
            )}
          </VStack>
        )}
        {children}
      </Container>
    </section>
  )
}

/** The site's h2: Public Sans semibold, tight, the size every section title shares. */
export function SectionTitle({
  children,
  className,
  id,
}: {
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return (
    <Heading
      level={2}
      id={id}
      textWrap="balance"
      className={cn("heading-section", className)}
    >
      {children}
    </Heading>
  )
}
