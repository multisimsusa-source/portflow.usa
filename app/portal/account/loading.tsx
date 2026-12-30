import { BlockSkeleton, HeaderSkeleton, PageSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your account" gap={6}>
      <HeaderSkeleton hasDescription={false} />
      <BlockSkeleton height={405} />
      <BlockSkeleton height={322} />
    </PageSkeleton>
  )
}
