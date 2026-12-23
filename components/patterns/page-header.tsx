import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/patterns/back-link"

/**
 * The top of every portal and console page: an optional way back, one h1 (mono when it is an
 * order number), its status tag, one line of context, and actions on the end. Same shape on
 * every screen so people always know where they are. `media` (a carrier logo) sits before the
 * title block.
 */
export function PageHeader({
  title,
  description,
  actions,
  back,
  status,
  media,
  isTitleMono = false,
}: {
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  back?: { href: string; label: string }
  status?: React.ReactNode
  media?: React.ReactNode
  isTitleMono?: boolean
}) {
  return (
    <VStack as="header" gap={3}>
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <VStack gap={4} className="sm:flex-row sm:items-end sm:justify-between">
        <HStack gap={4} align="center" className="min-w-0">
          {media}
          <VStack gap={1} className="min-w-0">
            <HStack gap={3} align="center" wrap="wrap">
              <Heading level={1} className={isTitleMono ? "num" : undefined}>
                {title}
              </Heading>
              {status}
            </HStack>
            {description && (
              <Text type="supporting" as="p" className="max-w-3xl">
                {description}
              </Text>
            )}
          </VStack>
        </HStack>
        {actions && (
          <HStack gap={2} wrap="wrap" className="shrink-0">
            {actions}
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}
