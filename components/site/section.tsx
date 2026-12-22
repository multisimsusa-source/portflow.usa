import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { cn } from "@/lib/utils"

/** One site section: shared container, rhythm and an h2 that names the section. */
export function Section({
  id,
  title,
  intro,
  children,
  className,
  band = false,
}: {
  id?: string
  title?: string
  intro?: string
  children: React.ReactNode
  className?: string
  band?: boolean
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 md:py-24", band && "bg-canvas", className)}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {title && (
          <VStack gap={3} className="mb-10 max-w-[65ch]">
            <SectionTitle>{title}</SectionTitle>
            {intro && (
              <Text as="p" color="secondary">
                {intro}
              </Text>
            )}
          </VStack>
        )}
        {children}
      </div>
    </section>
  )
}

/** The site's h2: Archivo set wide, the size every section title shares. */
export function SectionTitle({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <Heading level={2} id={id} textWrap="balance" className={cn("type-title text-[1.75rem] md:text-[2.125rem]", className)}>
      {children}
    </Heading>
  )
}
