import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/** A sign-in page's one title, set as large as its longest word allows. */
export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <VStack gap={4} className="mb-8 md:mb-10">
      <div data-hero-title>
        <Heading level={1} data-short={title.length <= 8 || undefined} className="info-auth-title">
          {title}
        </Heading>
      </div>
      {children && (
        <Text as="p" color="secondary" className="text-lg leading-relaxed">
          {children}
        </Text>
      )}
    </VStack>
  )
}
