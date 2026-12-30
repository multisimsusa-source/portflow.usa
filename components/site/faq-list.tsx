"use client"

import { Collapsible, CollapsibleGroup } from "@astryxdesign/core/Collapsible"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { usePageGlide, useReducedMotion } from "@/components/patterns/use-page-glide"
import type { Faq } from "@/lib/faq"
import { cn } from "@/lib/utils"

/**
 * Questions as lines of type that light up under the pointer and stay lit while open: any number
 * open at once, all closed to start (.faq-row in app/styles/home-story.css). An answer reveals from its edge while the questions and sections below glide down (usePageGlide).
 */
export function FaqList({ items }: { items: Faq[] }) {
  const glide = usePageGlide()
  // Under Reduce Motion the answer alone fades in (by touch) or appears (with a mouse).
  const reduce = useReducedMotion()
  return (
    <CollapsibleGroup type="multiple" defaultValue={[]} density="spacious">
      <VStack gap={0} className="faq-list">
        {items.map((item) => (
          <div key={item.q} className="faq-row">
          <Collapsible
            value={item.q}
            animatedLayout={glide}
            trigger={
              <Text className="faq-q">
                {item.q}
              </Text>
            }
          >
            <Text
              as="p"
              color="secondary"
              className={cn("block max-w-measure-body px-1 pt-5 pb-8 text-lg leading-relaxed md:px-5", reduce && "motion-enter")}
            >
              {item.a}
            </Text>
          </Collapsible>
          </div>
        ))}
      </VStack>
    </CollapsibleGroup>
  )
}
