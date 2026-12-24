import { HeaderSkeleton, PageSkeleton, StatsSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your wallet">
      <HeaderSkeleton />
      <StatsSkeleton count={2} />
      <TableSkeleton rows={8} columns={5} />
    </PageSkeleton>
  )
}
