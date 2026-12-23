import { Card } from "@astryxdesign/core/Card"
import { Divider } from "@astryxdesign/core/Divider"
import { HStack } from "@astryxdesign/core/HStack"
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList"
import { Text } from "@astryxdesign/core/Text"
import { Token } from "@astryxdesign/core/Token"

import { plural } from "@/lib/format"

/** One delivered line as the portal shows it, filled with made-up values (555-01xx is reserved for fiction). */
export function ExampleLine({
  carrierName,
  validityDays,
}: {
  carrierName: string
  validityDays: number
}) {
  const fields = [
    ["Phone number", "(212) 555-0147"],
    ["Account number", "4471 0923"],
    ["PIN", "8215"],
    ["Zip code", "10001"],
    ["Area code", "212"],
  ] as const

  return (
    <Card padding={0} className="overflow-hidden rounded-xl">
      <HStack gap={3} justify="between" vAlign="center" className="px-5 py-4">
        <Text weight="semibold">{carrierName}</Text>
        <Token label="Example, not a real number" size="sm" />
      </HStack>
      <Divider />
      <MetadataList
        columns={2}
        label={{ position: "top" }}
        className="px-5 py-5"
      >
        {fields.map(([label, value]) => (
          <MetadataListItem key={label} label={label}>
            <Text className="num text-base sm:text-lg">{value}</Text>
          </MetadataListItem>
        ))}
        <MetadataListItem label="Valid until">
          <Text>
            <Text className="num">{plural(validityDays, "day")}</Text> after
            delivery
          </Text>
        </MetadataListItem>
      </MetadataList>
    </Card>
  )
}
