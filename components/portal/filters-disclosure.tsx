"use client"

import { Collapsible } from "@astryxdesign/core/Collapsible"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { usePageGlide } from "@/components/patterns/use-page-glide"

/**
 * On phones the search and filters fold under one "Search and filter" row, so the orders
 * start in the first screen; open by itself when a filter is already set. From 768px they
 * show in full. Opening glides the orders below down instead of pushing them at once.
 */
export function FiltersDisclosure({ isActive, children }: { isActive: boolean; children: React.ReactNode }) {
  const glide = usePageGlide()
  return (
    <>
      <VStack className="md:hidden">
        <Collapsible defaultIsOpen={isActive} animatedLayout={glide} trigger={<Text weight="medium">{isActive ? "Search and filter (on)" : "Search and filter"}</Text>}>
          <VStack paddingBlockStart={2}>{children}</VStack>
        </Collapsible>
      </VStack>
      <VStack className="hidden md:flex">{children}</VStack>
    </>
  )
}
