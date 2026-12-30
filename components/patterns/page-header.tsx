import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs"
import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { BackLink } from "@/components/patterns/back-link"
import { cn } from "@/lib/utils"

/** Short names are set as large as a poster; long ones step down so they hold two lines. */
const fit = (title: string) => (title.length <= 16 ? "xl" : title.length <= 26 ? "lg" : "md")

/**
 * The top of every portal and console page: an optional way back, one large h1 (tabular when it is an
 * order number), its status tag, one line of context, and actions on the end. Same shape on
 * every screen so people always know where they are. `media` (a carrier logo) sits before the
 * title block. `breadcrumbs` (console detail pages) replaces `back` with the trail from the
 * list to this record, the current page last.
 */
export function PageHeader({
  title,
  description,
  actions,
  back,
  breadcrumbs,
  status,
  media,
  isTitleMono = false,
}: {
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  back?: { href: string; label: string }
  /** The way up: each parent list, then this page's own name (not linked). */
  breadcrumbs?: { href?: string; label: string; isMono?: boolean }[]
  status?: React.ReactNode
  media?: React.ReactNode
  isTitleMono?: boolean
}) {
  return (
    <VStack as="header" gap={4} className="frame-head">
      {breadcrumbs ? (
        <Breadcrumbs variant="supporting">
          {breadcrumbs.map((b, i) => (
            <BreadcrumbItem key={`${b.label}-${i}`} href={i < breadcrumbs.length - 1 ? b.href : undefined} isCurrent={i === breadcrumbs.length - 1}>
              {b.isMono ? <span className="num">{b.label}</span> : b.label}
            </BreadcrumbItem>
          ))}
        </Breadcrumbs>
      ) : (
        back && <BackLink href={back.href}>{back.label}</BackLink>
      )}
      <VStack gap={4} className="lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <HStack gap={5} align="center" className="min-w-0 max-sm:flex-col max-sm:items-start">
          {media}
          <VStack gap={4} className="min-w-0">
            <HStack gap={3} align="center" wrap="wrap">
              <h1 className={cn("page-title min-w-0 wrap-anywhere", isTitleMono && "num")} data-fit={fit(title)}>{title}</h1>
              {status}
            </HStack>
            {description && (
              <Text color="secondary" as="p" className="frame-lead max-w-3xl">
                {description}
              </Text>
            )}
          </VStack>
        </HStack>
        {actions && (
          <HStack gap={2} wrap="wrap" className="shrink-0">
            {actions}
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}
