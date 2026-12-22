import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

/** "21-40 of 132" with previous and next links that keep the other query parameters. */
export function Pager({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  if (total <= pageSize) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const last = Math.ceil(total / pageSize)
  return (
    <nav aria-label="Pages">
      <HStack gap={4} justify="between" align="center">
        <Text type="supporting" className="num">
          {from}-{to} of {total}
        </Text>
        <HStack gap={2}>
          <Button
            label="Previous page"
            isIconOnly
            icon={<ChevronLeftIcon aria-hidden className="size-4" />}
            href={page > 1 ? href(page - 1) : undefined}
            isDisabled={page <= 1}
          />
          <Button
            label="Next page"
            isIconOnly
            icon={<ChevronRightIcon aria-hidden className="size-4" />}
            href={page < last ? href(page + 1) : undefined}
            isDisabled={page >= last}
          />
        </HStack>
      </HStack>
    </nav>
  )
}

export const pageOf = (value: string | undefined) => Math.max(1, Number.parseInt(value ?? "1", 10) || 1)
