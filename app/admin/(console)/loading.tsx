import { Card } from "@astryxdesign/core/Card"
import { HStack } from "@astryxdesign/core/HStack"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * While a console page loads: the shape every console page shares (a header, a strip of
 * figures, a table), so nothing jumps when the real page arrives. The nav stays usable.
 */
export default function ConsoleLoading() {
  return (
    <VStack gap={8} aria-busy="true">
      <VisuallyHidden role="status">Loading</VisuallyHidden>
      <HStack justify="between" align="end" gap={4}>
        <VStack gap={2} className="w-full max-w-sm">
          <Skeleton height={32} width="12rem" index={0} />
          <Skeleton height={16} width="70%" index={1} />
        </VStack>
        <Skeleton height={36} width="8rem" index={1} />
      </HStack>
      <VStack className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <VStack key={i} gap={2} className="bg-card px-4 py-3.5">
            <Skeleton height={14} width="50%" index={i} />
            <Skeleton height={28} width="40%" index={i} />
          </VStack>
        ))}
      </VStack>
      <Card padding={0}>
        <VStack>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <HStack key={i} gap={6} align="center" className="border-b border-border px-4 py-3 last:border-b-0">
              <Skeleton height={16} width="5rem" index={i} />
              <Skeleton height={16} width="30%" index={i} />
              <Skeleton height={16} width="20%" index={i} />
            </HStack>
          ))}
        </VStack>
      </Card>
    </VStack>
  )
}
