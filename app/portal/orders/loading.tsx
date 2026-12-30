import { Skeleton } from "@astryxdesign/core/Skeleton"
import { HStack } from "@astryxdesign/core/HStack"

import { HeaderSkeleton, PageSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading orders" gap={6}>
      <HeaderSkeleton isLong />
      <HStack gap={3} className="overflow-hidden">
        {[72, 112, 112, 136, 96].map((w, i) => (
          <Skeleton key={i} width={w} height={72} radius={3} index={i} />
        ))}
      </HStack>
      <TableSkeleton rows={10} columns={7} />
    </PageSkeleton>
  )
}
