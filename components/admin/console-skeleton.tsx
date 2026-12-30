"use client"

import { usePathname } from "next/navigation"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { VStack } from "@astryxdesign/core/VStack"

import { HeaderSkeleton, PageSkeleton, TableSkeleton } from "@/components/portal/skeletons"
import { cn } from "@/lib/utils"

/** A panel with a line and a figure in it, at the height the real one has (`className`). */
function Plate({ className, index = 0 }: { className?: string; index?: number }) {
  return (
    <VStack justify="between" className={cn("panel p-6 md:p-9", className)}>
      <Skeleton height={18} width="35%" index={index} />
      <Skeleton height="40%" width="55%" index={index + 1} />
    </VStack>
  )
}

/** A control or a band, at the height the real one has. */
const Bar = ({ className, index = 0 }: { className: string; index?: number }) => (
  <VStack className={className}>
    <Skeleton radius={3} index={index} />
  </VStack>
)

/**
 * While a console page loads: that page's own shape, by its address, so nothing jumps when it
 * arrives. A record (an order, a dealer, a carrier) and anything new here get the shared shape.
 */
export function ConsoleSkeleton() {
  switch (usePathname()) {
    case "/admin":
      return (
        <PageSkeleton>
          <HeaderSkeleton actions={2} />
          <VStack className="grid gap-4 xl:grid-cols-12">
            <Plate className="min-h-96 xl:col-span-7 xl:min-h-140" />
            <VStack gap={4} className="xl:col-span-5">
              <Plate className="min-h-104 flex-1" index={1} />
              <Plate className="h-30" index={2} />
            </VStack>
          </VStack>
          <Bar className="h-140" index={3} />
        </PageSkeleton>
      )
    case "/admin/queue":
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton actions={1} />
          <VStack className="grid gap-4 xl:grid-cols-12">
            <Plate className="min-h-150 md:min-h-100 xl:col-span-8" />
            <VStack gap={4} className="hidden xl:col-span-4 xl:flex">
              <Skeleton height={36} width="35%" index={1} />
              {[0, 1, 2].map((i) => (
                <Bar key={i} className="flex-1" index={i + 1} />
              ))}
            </VStack>
          </VStack>
          <Bar className="h-13" index={2} />
          <TableSkeleton rows={10} columns={8} />
        </PageSkeleton>
      )
    case "/admin/orders":
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton actions={2} />
          <VStack gap={5}>
            <VStack className="ops-board">
              {[0, 1, 2, 3, 4].map((i) => (
                <VStack key={i} className={cn("panel ops-board-cell", i === 0 && "md:min-h-40", i === 1 && "md:min-h-33")}>
                  <Skeleton height={16} width="50%" index={i} />
                  <Skeleton height={40} width="60%" index={i} />
                </VStack>
              ))}
            </VStack>
            <Bar className="h-16" index={2} />
          </VStack>
          <TableSkeleton rows={14} columns={8} />
        </PageSkeleton>
      )
    case "/admin/dealers":
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton actions={1} />
          <Bar className="h-14 max-w-176" index={1} />
          <TableSkeleton rows={12} columns={6} />
        </PageSkeleton>
      )
    case "/admin/requests":
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton isLong />
          <Bar className="h-12.5 max-w-lg" index={1} />
          <VStack gap={2}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Bar key={i} className="h-22" index={i} />
            ))}
          </VStack>
        </PageSkeleton>
      )
    case "/admin/agents":
      return (
        <PageSkeleton>
          <HeaderSkeleton isLong />
          <Plate className="min-h-134 md:min-h-91" />
        </PageSkeleton>
      )
    case "/admin/carriers":
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton isLong actions={1} />
          <TableSkeleton rows={6} columns={5} isTall />
        </PageSkeleton>
      )
    case "/admin/settings":
      return (
        <PageSkeleton>
          <HeaderSkeleton hasDescription={false} />
          <Plate className="min-h-230 lg:min-h-133" />
          <Plate className="min-h-118" index={1} />
        </PageSkeleton>
      )
    default:
      return (
        <PageSkeleton gap={6}>
          <HeaderSkeleton hasBack />
          <VStack className="grid gap-4 xl:grid-cols-12">
            <Plate className="min-h-72 xl:col-span-8" />
            <VStack gap={4} className="hidden xl:col-span-4 xl:flex">
              {[0, 1].map((i) => (
                <VStack key={i} gap={3} justify="center" className="panel flex-1 p-6">
                  <Skeleton height={16} width="50%" index={i + 1} />
                  <Skeleton height={36} width="40%" index={i + 2} />
                </VStack>
              ))}
            </VStack>
          </VStack>
          <TableSkeleton />
        </PageSkeleton>
      )
  }
}
