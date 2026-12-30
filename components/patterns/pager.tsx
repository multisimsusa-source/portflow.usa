import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { Glyph } from "@/components/patterns/glyph"

/** "21-40 of 132" with previous and next links that keep the other query parameters. */
export function Pager({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  // One page, or a page past the end (the list shows its own empty state with a way back).
  if (total <= pageSize || page > Math.ceil(total / pageSize)) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  const last = Math.ceil(total / pageSize)
  return (
    <nav aria-label="Pages" className="flex flex-col gap-3">
      {/* Where this page sits in the whole list. */}
      <div aria-hidden className="ops-pages" style={{ "--part": (to - from + 1) / total, "--from": (from - 1) / total } as React.CSSProperties}>
        <span />
      </div>
      <HStack gap={4} justify="between" align="center">
        <Text color="secondary" className="num">
          <Text type="inherit" weight="bold" color="primary">
            {from}-{to}
          </Text>{" "}
          of {total}
        </Text>
        <HStack gap={2}>
          <Button
            label="Previous page"
            isIconOnly
            icon={<Glyph name="chevronLeft" size="sm" />}
            href={page > 1 ? href(page - 1) : undefined}
            isDisabled={page <= 1}
          />
          <Button
            label="Next page"
            isIconOnly
            icon={<Glyph name="chevronRight" size="sm" />}
            href={page < last ? href(page + 1) : undefined}
            isDisabled={page >= last}
          />
        </HStack>
      </HStack>
    </nav>
  )
}

/** The page asked for in the URL, 1 when missing or not a number, never past a sane bound. */
export const pageOf = (value: string | undefined) => Math.min(100_000, Math.max(1, Number.parseInt(value ?? "1", 10) || 1))
