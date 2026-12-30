import { DeliverySkeleton, HeaderSkeleton, PageSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the order">
      <HeaderSkeleton hasBack />
      <DeliverySkeleton />
      <TableSkeleton rows={5} columns={6} />
    </PageSkeleton>
  )
}
