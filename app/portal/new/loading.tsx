import { HeaderSkeleton, OrderFormSkeleton, PageSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the order form">
      <HeaderSkeleton isLong />
      <OrderFormSkeleton />
    </PageSkeleton>
  )
}
