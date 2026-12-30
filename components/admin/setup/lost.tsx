import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { markGreen, markNavy } from "@/lib/brand-mark"

/** A console page with nothing to show: the message set large, the logo come apart behind it. */
export function Lost({ title, description, actions }: { title: string; description: string; actions: React.ReactNode }) {
  return (
    <VStack justify="end" className="surface-navy setup-plate setup-lost">
      <svg viewBox="0 0 86 75" aria-hidden focusable="false" className="setup-lost-mark">
        <g className="setup-lost-navy">
          {markNavy.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </g>
        <g className="setup-lost-green">
          {markGreen.map((points) => (
            <polygon key={points} points={points} />
          ))}
        </g>
      </svg>
      <VStack gap={5} className="relative max-w-3xl">
        <h1 className="page-title" data-fit="lg">
          {title}
        </h1>
        <Text as="p" color="secondary" className="frame-lead max-w-measure-lead">
          {description}
        </Text>
        <HStack gap={2} wrap="wrap">
          {actions}
        </HStack>
      </VStack>
    </VStack>
  )
}
