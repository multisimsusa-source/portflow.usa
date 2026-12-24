"use client"

import { Collapsible, CollapsibleGroup } from "@astryxdesign/core/Collapsible"
import { Section } from "@astryxdesign/core/Section"
import { Text } from "@astryxdesign/core/Text"

import { usePageGlide } from "@/components/patterns/use-page-glide"
import type { Faq } from "@/lib/faq"

/**
 * Questions as a divided accordion: any number open at once, all closed to start. An answer
 * reveals from its edge while the questions and sections below glide down (usePageGlide).
 */
export function FaqList({ items }: { items: Faq[] }) {
  const glide = usePageGlide()
  return (
    <Section variant="transparent" padding={0} dividers={["top"]}>
      <CollapsibleGroup
        type="multiple"
        defaultValue={[]}
        hasDividers
        density="spacious"
      >
        {items.map((item) => (
          <Collapsible
            key={item.q}
            value={item.q}
            animatedLayout={glide}
            trigger={
              <Text weight="semibold" className="py-2 text-base md:text-lg">
                {item.q}
              </Text>
            }
          >
            <Text
              as="p"
              color="secondary"
              className="max-w-measure-body pb-3 text-base leading-relaxed"
            >
              {item.a}
            </Text>
          </Collapsible>
        ))}
      </CollapsibleGroup>
    </Section>
  )
}
