"use client"

import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { DownloadIcon } from "lucide-react"

/** A plain anchor: exports are file downloads from a route handler, not pages to navigate to. */
const FileLink = (props: React.ComponentProps<"a">) => <a {...props} />

/** Excel and CSV download buttons for a route that takes `format=xlsx|csv`. */
export function ExportButtons({ href, isDisabled = false }: { href: string; isDisabled?: boolean }) {
  const join = href.includes("?") ? "&" : "?"
  return (
    <HStack gap={2} wrap="wrap">
      {(["xlsx", "csv"] as const).map((format) => (
        <Button
          key={format}
          label={format === "xlsx" ? "Excel" : "CSV"}
          icon={<Icon icon={DownloadIcon} />}
          href={isDisabled ? undefined : `${href}${join}format=${format}`}
          isDisabled={isDisabled}
          as={FileLink}
        />
      ))}
    </HStack>
  )
}
