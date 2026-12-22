import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { cn } from "@/lib/utils"

/** The top of an inner website page: one h1, a lead, optional actions. */
export function PageIntro({
  title,
  lead,
  children,
  className,
}: {
  title: React.ReactNode
  lead?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-b", className)}>
      <VStack gap={5} className="mx-auto max-w-6xl px-5 pt-12 pb-12 md:px-8 md:pt-16 md:pb-16">
        <Heading level={1} textWrap="balance" className="type-display max-w-[20ch] text-[2.25rem] md:text-[3rem]">
          {title}
        </Heading>
        {lead && (
          <Text as="p" type="large" color="secondary" className="max-w-[56ch] text-lg">
            {lead}
          </Text>
        )}
        {children && (
          <HStack gap={3} wrap="wrap" className="mt-2">
            {children}
          </HStack>
        )}
      </VStack>
    </section>
  )
}
