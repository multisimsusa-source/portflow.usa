"use client"

import { useRef, useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { CheckIcon, CopyIcon, DownloadIcon } from "lucide-react"

import { useNotify } from "@/components/patterns/notify"

/**
 * Copies text and says so twice: the icon turns to a check in place, and a toast names what
 * was copied ("Copied 12 phone numbers"). A refused clipboard (an old browser, a page
 * without permission) says what to do instead of failing silently.
 */
export function CopyAction({
  text,
  label,
  done,
  size = "md",
  variant = "secondary",
  isIconOnly = false,
  isDisabled = false,
  copies,
}: {
  text: string | (() => string)
  /** The button's name, also its tooltip when icon only. */
  label: string
  /** What the toast says after a copy. */
  done: string
  size?: "sm" | "md" | "lg"
  variant?: "secondary" | "ghost"
  isIconOnly?: boolean
  isDisabled?: boolean
  /** What lights up while it says "Copied": one line, a column of the table, or every line. */
  copies?: "line" | "phone" | "account" | "pin" | "all"
}) {
  const notify = useNotify()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text)
    } catch {
      notify.error("Copy was blocked by the browser. Use Excel or CSV, or select the text and copy it.", { id: "copy" })
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1600)
    // One toast for every copy: ten quick copies update it in place instead of stacking ten.
    notify.success(done, { id: "copy" })
  }

  return (
    <>
      <Button
        // The row or column this button copies lights up with it (portal.css reads these).
        data-copied={copied || undefined}
        data-copies={copies}
        label={isIconOnly || !copied ? label : "Copied"}
        tooltip={isIconOnly ? label : undefined}
        size={size}
        variant={variant}
        isIconOnly={isIconOnly}
        icon={<Icon icon={copied ? CheckIcon : CopyIcon} size="sm" className={copied ? "text-success-ink" : undefined} />}
        isDisabled={isDisabled}
        onClick={copy}
      />
      <VisuallyHidden aria-live="polite">{copied ? "Copied" : ""}</VisuallyHidden>
    </>
  )
}

/** A plain anchor, so the link still downloads where scripts have not loaded. */
const FileLink = (props: React.ComponentProps<"a">) => <a {...props} />

/**
 * Excel and CSV downloads of an order's delivered lines. With scripts on, the file is fetched
 * first, so a failure shows as a toast instead of a broken download, and a finished one is
 * named in a toast.
 */
export function ExportLinks({ number, isDisabled = false }: { number: number; isDisabled?: boolean }) {
  const notify = useNotify()
  const [busy, setBusy] = useState<"xlsx" | "csv" | null>(null)

  async function download(event: React.MouseEvent, href: string, format: "xlsx" | "csv") {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    if (busy) return
    setBusy(format)
    try {
      const res = await fetch(href, { cache: "no-store" })
      if (!res.ok) throw new Error(String(res.status))
      const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? `PF-${number}-numbers.${format}`
      const url = URL.createObjectURL(await res.blob())
      const a = document.createElement("a")
      a.href = url
      a.download = name
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      notify.success(`Downloaded ${name}`, { id: "export" })
    } catch {
      notify.error(
        navigator.onLine ? "The file could not be made. Try again, or copy the lines instead." : "You are offline. Reconnect and download again.",
        { id: "export" }
      )
    } finally {
      setBusy(null)
    }
  }

  return (
    <HStack gap={2} wrap="wrap">
      {(["xlsx", "csv"] as const).map((format) => {
        const href = `/api/export/${number}?format=${format}`
        return (
          <Button
            key={format}
            label={format === "xlsx" ? "Excel" : "CSV"}
            icon={<Icon icon={DownloadIcon} />}
            href={isDisabled ? undefined : href}
            isDisabled={isDisabled}
            isLoading={busy === format}
            tooltip={`Download the delivered lines as ${format === "xlsx" ? "an Excel file" : "a CSV file"}`}
            onClick={(e: React.MouseEvent) => download(e, href, format)}
            as={FileLink}
          />
        )
      })}
    </HStack>
  )
}
