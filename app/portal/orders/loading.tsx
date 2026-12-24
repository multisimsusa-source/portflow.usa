import { Skeleton } from "@astryxdesign/core/Skeleton"
import { HStack } from "@astryxdesign/core/HStack"

import { HeaderSkeleton, PageSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading orders">
      <HeaderSkeleton />
      <HStack gap={4}>
        {[40, 88, 88, 104, 72].map((w, i) => (
          <Skeleton key={i} width={w} height={20} index={i} />
        ))}
      </HStack>
      <TableSkeleton rows={10} columns={7} />
    </PageSkeleton>
  )
}
