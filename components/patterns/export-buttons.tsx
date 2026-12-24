"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { DownloadIcon } from "lucide-react"

import { useNotify } from "@/components/patterns/notify"

/** A plain anchor, so the link still downloads where scripts have not loaded. */
const FileLink = (props: React.ComponentProps<"a">) => <a {...props} />

/**
 * Excel and CSV download buttons for a route that takes `format=xlsx|csv`. With scripts on, the
 * file is fetched first, so a failure is a toast instead of a broken download, and a finished
 * one is named in a toast. A modified click (new tab, save as) is left to the browser.
 */
export function ExportButtons({ href, isDisabled = false, disabledReason = "Nothing to export yet" }: { href: string; isDisabled?: boolean; disabledReason?: string }) {
  const notify = useNotify()
  const [busy, setBusy] = useState<"xlsx" | "csv" | null>(null)
  const join = href.includes("?") ? "&" : "?"

  async function download(event: React.MouseEvent, url: string, format: "xlsx" | "csv") {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (busy) return
    setBusy(format)
    try {
      const res = await fetch(url, { cache: "no-store" })
      if (!res.ok) throw new Error(String(res.status))
      const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? `portflow-export.${format}`
      const blob = URL.createObjectURL(await res.blob())
      const a = document.createElement("a")
      a.href = blob
      a.download = name
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(blob), 1000)
      notify.success(`Downloaded ${name}`, { id: "export" })
    } catch {
      notify.error(navigator.onLine ? "The file could not be made. Try again." : "You're offline. Reconnect and download again.", { id: "export" })
    } finally {
      setBusy(null)
    }
  }

  return (
    <HStack gap={2} wrap="wrap">
      {(["xlsx", "csv"] as const).map((format) => {
        const url = `${href}${join}format=${format}`
        return (
          <Button
            key={format}
            label={format === "xlsx" ? "Excel" : "CSV"}
            icon={<Icon icon={DownloadIcon} />}
            href={isDisabled ? undefined : url}
            isDisabled={isDisabled}
            isLoading={busy === format}
            tooltip={isDisabled ? disabledReason : `Download as ${format === "xlsx" ? "an Excel file" : "a CSV file"}`}
            onClick={(e: React.MouseEvent) => download(e, url, format)}
            as={FileLink}
          />
        )
      })}
    </HStack>
  )
}
