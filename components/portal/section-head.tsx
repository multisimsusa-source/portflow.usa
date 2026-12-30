import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph } from "@/components/patterns/glyph"

/** A portal section's heading, set large, with an optional line under it and a way to the full list on the end. */
export function SectionHead({
  id,
  title,
  description,
  more,
}: {
  id: string
  title: string
  description?: string
  more?: { href: string; label: string }
}) {
  return (
    <HStack gap={4} justify="between" align="end" className="min-h-11">
      <VStack gap={1.5}>
        <h2 id={id} className="portal-title">
          {title}
        </h2>
        {description && (
          <Text color="secondary" as="p">
            {description}
          </Text>
        )}
      </VStack>
      {more && <Button label={more.label} href={more.href} variant="ghost" endContent={<Glyph name="arrowRight" size="sm" />} />}
    </HStack>
  )
}
