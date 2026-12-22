import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

export function AuthHeading({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <VStack gap={2} className="mb-8">
      <Heading level={1} className="type-page-title">
        {title}
      </Heading>
      {children && (
        <Text as="p" type="supporting">
          {children}
        </Text>
      )}
    </VStack>
  )
}
