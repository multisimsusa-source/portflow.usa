import { BlockSkeleton, HeaderSkeleton, PageSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your account">
      <HeaderSkeleton />
      <BlockSkeleton height={200} />
      <BlockSkeleton height={240} />
    </PageSkeleton>
  )
}
