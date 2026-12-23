import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"

import { Glyph } from "@/components/patterns/glyph"

/** "← Dealers": the way back to a list from one of its records. */
export function BackLink({
  href,
  children,
}: {
  href: string
  children: string
}) {
  return (
    <Text type="inherit" display="block">
      <Link href={href} color="secondary" type="supporting" className="-my-2 inline-block py-2">
        <HStack as="span" gap={1.5} align="center" className="inline-flex">
          <Glyph name="arrowLeft" size="sm" />
          {children}
        </HStack>
      </Link>
    </Text>
  )
}
