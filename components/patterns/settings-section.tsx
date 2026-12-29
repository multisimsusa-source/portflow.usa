import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * One block of a settings or account page, in the annotated layout (as Polaris and Primer lay
 * out settings): the name and what it does on the left third from 1024px, the fields or details
 * on the right. Stacked on phones. Every settings-style page uses it, so their columns line up.
 */
export function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="grid gap-4 lg:grid-cols-12 lg:gap-6">
      <VStack gap={2} className="lg:col-span-4">
        <Heading level={2} id={id}>
          {title}
        </Heading>
        {description && (
          <Text type="supporting" as="p" className="max-w-measure-lead">
            {description}
          </Text>
        )}
      </VStack>
      <VStack gap={4} className="min-w-0 lg:col-span-8">
        {children}
      </VStack>
    </section>
  )
}
