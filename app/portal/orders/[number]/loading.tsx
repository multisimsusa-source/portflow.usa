import { HeaderSkeleton, PageSkeleton, StatsSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the order">
      <HeaderSkeleton hasBack />
      <StatsSkeleton />
      <TableSkeleton rows={5} columns={6} />
    </PageSkeleton>
  )
}
