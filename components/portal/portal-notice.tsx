import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { cn } from "@/lib/utils"

/**
 * Nothing to show, or something went wrong: said large and from the left, beside a stack of
 * empty line slots. Used for every empty, not-found and failed state in the portal.
 */
export function PortalNotice({
  title,
  description,
  headingLevel = 2,
  actions,
  className,
}: {
  title: string
  description: string
  headingLevel?: 1 | 2 | 3
  actions?: React.ReactNode
  className?: string
}) {
  const Title = `h${headingLevel}` as "h1" | "h2" | "h3"
  return (
    <VStack justify="end" className={cn("panel portal-notice", headingLevel === 1 && "portal-notice-page", className)}>
      <span aria-hidden className="portal-slots">
        <span />
        <span />
        <span />
      </span>
      <VStack gap={4} hAlign="start" className="relative">
        <Title className={headingLevel === 1 ? "portal-display" : "portal-title"}>{title}</Title>
        <Text as="p" color="secondary" className="max-w-measure-lead text-pretty">
          {description}
        </Text>
        {actions && (
          <HStack gap={2} wrap="wrap" className="pt-2">
            {actions}
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}
