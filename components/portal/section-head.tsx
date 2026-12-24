import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"

import { Glyph } from "@/components/patterns/glyph"

/** A dashboard section's heading, with an optional way to the full list on the end. */
export function SectionHead({ id, title, more }: { id: string; title: string; more?: { href: string; label: string } }) {
  return (
    <HStack gap={4} justify="between" align="center" className="min-h-11">
      <Heading level={2} id={id}>
        {title}
      </Heading>
      {more && <Button label={more.label} href={more.href} variant="ghost" size="sm" endContent={<Glyph name="arrowRight" size="sm" />} />}
    </HStack>
  )
}
