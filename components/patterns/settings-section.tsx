import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { cn } from "@/lib/utils"

/**
 * One block of a settings or account page: a night plate carrying the name and what it does, and
 * the fields or details on the panel beside it. Stacked on phones. Don't put a Card inside.
 * - `split` (default) the plate on the left third, the fields on the right
 * - `stack` the plate across the top, for long forms and narrow columns
 * - `deck`  the whole block is night: a few large dials (SettingsForm's Orders)
 */
export function SettingsSection({
  id,
  title,
  description,
  layout = "split",
  className,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  layout?: "split" | "stack" | "deck"
  className?: string
  children: React.ReactNode
}) {
  const split = layout === "split"
  return (
    <section
      aria-labelledby={id}
      className={cn("panel setup-section @container", split && "lg:grid lg:grid-cols-12", layout === "deck" && "surface-navy setup-plate", className)}
    >
      <VStack
        gap={3}
        className={cn(
          "p-5 md:p-8",
          layout !== "deck" && "surface-navy setup-plate",
          split ? "lg:col-span-4" : "@3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:gap-10"
        )}
      >
        <Heading level={2} id={id} className="setup-heading">
          {title}
        </Heading>
        {description && (
          <Text type="supporting" as="p" className="max-w-measure-lead text-pretty">
            {description}
          </Text>
        )}
      </VStack>
      <VStack gap={5} className={cn("min-w-0 p-5 md:p-8", split && "lg:col-span-8", layout === "deck" && "pt-0 md:pt-0")}>
        {children}
      </VStack>
    </section>
  )
}
