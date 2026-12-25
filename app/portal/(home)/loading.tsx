import { VStack } from "@astryxdesign/core/VStack"

import { HeaderSkeleton, PageSkeleton, StatsSkeleton, TableSkeleton, BlockSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your dashboard">
      <HeaderSkeleton hasAction />
      <StatsSkeleton count={3} />
      <VStack gap={8} className="xl:grid xl:grid-cols-3">
        <VStack className="xl:col-span-2">
          <TableSkeleton />
        </VStack>
        <BlockSkeleton height={280} />
      </VStack>
    </PageSkeleton>
  )
}
