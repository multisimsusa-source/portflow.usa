import { HeaderSkeleton, PageSkeleton, TableSkeleton, WalletSkeleton } from "@/components/portal/skeletons"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your wallet">
      <HeaderSkeleton isLong />
      <WalletSkeleton />
      <TableSkeleton rows={8} columns={5} />
    </PageSkeleton>
  )
}
