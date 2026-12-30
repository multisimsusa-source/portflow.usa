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
export function PageSkeleton({ children, label = "Loading", gap = 8 }: { children: React.ReactNode; label?: string; gap?: 6 | 8 }) {
  return (
    <VStack gap={gap} aria-busy="true">
      <VisuallyHidden role="status">{label}</VisuallyHidden>
      {children}
    </VStack>
  )
}

/** PageHeader's own frame, so the title's line is as tall as the real one at every width. */
export function HeaderSkeleton({
  hasBack = false,
  hasDescription = true,
  isLong = false,
  size = "xl",
  actions = 0,
}: {
  hasBack?: boolean
  hasDescription?: boolean
  /** Its line of context takes two on a phone. */
  isLong?: boolean
  /** The title's step in PageHeader: long names (a business) are set smaller. */
  size?: "xl" | "lg"
  /** How many buttons stand at its end (under the title on phones). */
  actions?: number
}) {
  return (
    <VStack gap={4} className="frame-head">
      {hasBack && <Skeleton width={72} height={20} />}
      <VStack gap={4} className="lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <VStack gap={4} className="w-full max-w-md">
          <div className="page-title" data-fit={size}>
            <Skeleton width="4em" height="0.9em" />
          </div>
          {hasDescription && <Skeleton width="85%" index={1} className={cn("h-6.5!", isLong && "max-sm:h-13!")} />}
        </VStack>
        {actions > 0 && (
          <HStack gap={2}>
            {Array.from({ length: actions }, (_, i) => (
              <Skeleton key={i} width={128} height={36} radius={2} index={2} />
            ))}
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}

/** Home's bento: the balance, the waiting tile beside it, two figures under it. */
export function HomeSkeleton() {
  return (
    <VStack gap={0} className="portal-home">
      <VStack justify="between" className="panel portal-hero">
        <Skeleton width={96} height={20} />
        <Skeleton width="72%" height={112} radius={3} index={1} />
      </VStack>
      <VStack justify="between" className="panel portal-tile portal-waiting">
        <Skeleton width={128} height={16} index={1} />
        <Skeleton width="60%" height={88} radius={3} index={2} />
      </VStack>
      {["portal-delivered", "portal-spent"].map((area, i) => (
        <VStack key={area} justify="between" className={cn("panel portal-tile", area)}>
          <Skeleton width={80} height={16} index={i + 2} />
          <Skeleton width="70%" height={48} index={i + 2} />
        </VStack>
      ))}
    </VStack>
  )
}

/** The order form: carrier bars and the fields beside the ticket. */
export function OrderFormSkeleton() {
  return (
    <VStack gap={8} className="lg:grid lg:grid-cols-12 lg:gap-10">
      <VStack gap={8} className="lg:col-span-7">
        <VStack gap={3}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={88} radius={4} index={i} />
          ))}
        </VStack>
        <Skeleton height={320} radius={4} index={4} />
      </VStack>
      <VStack className="max-lg:hidden lg:col-span-5">
        <Skeleton height={520} radius={4} index={2} />
      </VStack>
    </VStack>
  )
}

/** An order's delivery panel and the facts beside it. */
export function DeliverySkeleton() {
  return (
    <VStack gap={0} className="portal-delivery">
      <VStack justify="between" className="panel portal-delivery-main">
        <Skeleton width={96} height={20} />
        <Skeleton width="45%" height={128} radius={3} index={1} />
        <Skeleton height={28} index={2} />
      </VStack>
      <VStack justify="between" className="panel portal-delivery-facts">
        {[0, 1, 2].map((i) => (
          <HStack key={i} justify="between" align="center" className="portal-fact">
            <Skeleton width={88} height={16} index={i} />
            <Skeleton width={72} height={32} index={i} />
          </HStack>
        ))}
      </VStack>
    </VStack>
  )
}

/** The wallet: the card and the pocket it stands in. */
export function WalletSkeleton() {
  return (
    <VStack className="portal-wallet">
      <VStack justify="between" className="panel portal-wallet-card">
        <Skeleton width={96} height={20} />
        <Skeleton width="55%" height={120} radius={3} index={1} />
      </VStack>
      <VStack className="surface-navy portal-wallet-pocket">
        <Skeleton width={180} height={32} index={2} />
        <Skeleton width="80%" height={16} index={3} />
      </VStack>
    </VStack>
  )
}

export function TableSkeleton({ rows = 6, columns = 6, isTall = false }: { rows?: number; columns?: number; isTall?: boolean }) {
  return (
    <Card padding={0}>
      <VStack gap={0} className="divide-y">
        <HStack gap={6} className="overflow-hidden px-4 py-3">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} width={c === 0 ? 64 : 80} height={14} />
          ))}
        </HStack>
        {Array.from({ length: rows }, (_, r) => (
          <HStack key={r} gap={6} align="center" className={cn("overflow-hidden px-4", isTall ? "py-8" : "py-4")}>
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
