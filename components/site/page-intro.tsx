import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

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
      <div
        className={cn(
          "mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-14 md:px-8 md:pt-20 md:pb-20",
          aside && "lg:grid-cols-12 lg:items-center lg:gap-12",
        )}
      >
        <VStack gap={6} className={cn("motion-rise", aside && "lg:col-span-6")}>
          <Heading level={1} textWrap="balance" className="heading-page max-w-[18ch]">
            {title}
          </Heading>
          {lead && (
            <Text as="p" color="secondary" className="max-w-[52ch] text-lg leading-relaxed md:text-xl">
              {lead}
            </Text>
          )}
          {children && (
            <HStack gap={3} wrap="wrap" className="mt-2">
              {children}
            </HStack>
          )}
        </VStack>
        {aside && <div className="motion-rise-late lg:col-span-6">{aside}</div>}
      </div>
    </section>
  )
}
