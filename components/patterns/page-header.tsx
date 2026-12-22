import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/** The top of a portal page: one h1, an optional line of context, actions on the end. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <VStack gap={1}>
        <Heading level={1}>{title}</Heading>
        {description && (
          <Text type="supporting" as="p">
            {description}
          </Text>
        )}
      </VStack>
      {actions && (
        <HStack gap={2} wrap="wrap">
          {actions}
        </HStack>
      )}
    </header>
  )
}
