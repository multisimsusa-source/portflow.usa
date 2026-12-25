import { Card } from "@astryxdesign/core/Card"
import { HStack } from "@astryxdesign/core/HStack"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"

import { cn } from "@/lib/utils"

/**
 * Loading shapes for portal pages, drawn in the same frames as the real ones (header, figure
 * strip, table card) so nothing jumps when the data lands. Astryx Skeleton shimmers on its
 * own clock and holds still under Reduce Motion.
 */
export function PageSkeleton({ children, label = "Loading" }: { children: React.ReactNode; label?: string }) {
  return (
    <VStack gap={8} aria-busy="true">
      <VisuallyHidden role="status">{label}</VisuallyHidden>
      {children}
    </VStack>
  )
}

export function HeaderSkeleton({ hasBack = false, hasAction = false }: { hasBack?: boolean; hasAction?: boolean }) {
  return (
    <VStack gap={3}>
      {hasBack && <Skeleton width={72} height={16} />}
      <HStack gap={4} justify="between" align="end">
        <VStack gap={2} className="w-full max-w-md">
          <Skeleton width="60%" height={32} />
          <Skeleton width="85%" height={16} index={1} />
        </VStack>
        {hasAction && <Skeleton width={136} height={44} radius={2} index={2} />}
      </HStack>
    </VStack>
  )
}

export function StatsSkeleton({ count = 4 }: { count?: 2 | 3 | 4 }) {
  return (
    <VStack
      gap={0}
      className={cn(
        "grid gap-px overflow-hidden rounded-lg border bg-border",
        count === 2 ? "sm:grid-cols-2" : count === 3 ? "grid-cols-2 sm:grid-cols-3 max-sm:[&>*:first-child]:col-span-2" : "grid-cols-2 lg:grid-cols-4"
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <VStack key={i} gap={2} className="bg-card px-4 py-3.5">
          <Skeleton width={88} height={14} index={i} />
          <Skeleton width={120} height={28} index={i} />
          <Skeleton width={140} height={14} index={i} />
        </VStack>
      ))}
    </VStack>
  )
}

export function TableSkeleton({ rows = 6, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <Card padding={0}>
      <VStack gap={0} className="divide-y">
        <HStack gap={6} className="px-4 py-3">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} width={c === 0 ? 64 : 80} height={14} />
          ))}
        </HStack>
        {Array.from({ length: rows }, (_, r) => (
          <HStack key={r} gap={6} align="center" className="px-4 py-4">
            {Array.from({ length: columns }, (_, c) => (
              <Skeleton key={c} width={c === 0 ? 64 : c === columns - 1 ? 88 : 80} height={16} index={r} />
            ))}
          </HStack>
        ))}
      </VStack>
    </Card>
  )
}

export function BlockSkeleton({ height = 240 }: { height?: number }) {
  return <Skeleton height={height} radius={3} />
}
