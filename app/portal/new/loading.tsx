import { VStack } from "@astryxdesign/core/VStack"

import { BlockSkeleton, HeaderSkeleton, PageSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the order form">
      <HeaderSkeleton />
      <VStack gap={8} className="lg:grid lg:grid-cols-12 lg:gap-10">
        <VStack gap={6} className="lg:col-span-7">
          <BlockSkeleton height={176} />
          <BlockSkeleton height={72} />
        </VStack>
        <VStack className="lg:col-span-5">
          <BlockSkeleton height={360} />
        </VStack>
      </VStack>
    </PageSkeleton>
  )
}
