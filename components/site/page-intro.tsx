import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Container } from "@/components/site/layout"
import { cn } from "@/lib/utils"

/** The top of an inner website page: one h1, a lead, optional actions, and an optional visual on the right. */
export function PageIntro({
  title,
  lead,
  children,
  aside,
  className,
}: {
  title: React.ReactNode
  lead?: React.ReactNode
  children?: React.ReactNode
  /** A photo or a small live element; sits right of the text from lg up, below it on small screens. */
  aside?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-b", className)}>
      <Container
        className={cn(
          "grid gap-10 py-14 md:py-20",
          aside && "lg:grid-cols-12 lg:items-center lg:gap-12"
        )}
      >
        <VStack gap={6} className={cn(aside && "lg:col-span-6")}>
          <div data-hero-title>
            <Heading
              level={1}
              textWrap="balance"
              className="heading-page max-w-measure-title"
            >
              {title}
            </Heading>
          </div>
          {lead && (
            <div data-hero-item>
              <Text
                as="p"
                color="secondary"
                className="max-w-measure-lead text-lg leading-relaxed md:text-xl"
              >
                {lead}
              </Text>
            </div>
          )}
          {children && (
            <div data-hero-item className="mt-2">
              <HStack gap={3} wrap="wrap">
                {children}
              </HStack>
            </div>
          )}
        </VStack>
        {aside && (
          <div data-hero-item className="lg:col-span-6">
            <VStack>{aside}</VStack>
          </div>
        )}
      </Container>
    </section>
  )
}
