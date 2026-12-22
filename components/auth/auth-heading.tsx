import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <VStack gap={3} className="mb-10">
      <Heading level={1} className="heading-section">
        {title}
      </Heading>
      {children && (
        <Text as="p" color="secondary" className="leading-relaxed">
          {children}
        </Text>
      )}
    </VStack>
  )
}
