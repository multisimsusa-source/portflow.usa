import { BlockSkeleton, HeaderSkeleton, HomeSkeleton, PageSkeleton, TableSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your dashboard">
      <HeaderSkeleton size="lg" actions={1} />
      <HomeSkeleton />
      <BlockSkeleton height={272} />
      <TableSkeleton />
    </PageSkeleton>
  )
}
