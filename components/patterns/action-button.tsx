"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"

import { useNotify } from "@/components/patterns/notify"

export type ActionResult = { error?: string; done?: string }
type Confirm = { title: string; description: string; action: string; destructive?: boolean }

/**
 * Runs one server action, optionally behind a confirmation, reports the outcome
 * as a toast and refreshes the page's data.
 */
export function ActionButton({
  action,
  label,
  confirm,
  variant = "secondary",
  size,
  icon,
  iconOnly,
}: {
  action: () => Promise<ActionResult>
  /** Visible text; the accessible name when `iconOnly`. */
  label: string
  confirm?: Confirm
  variant?: "primary" | "secondary" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  icon?: React.ReactNode
  iconOnly?: boolean
}) {
  const router = useRouter()
  const notify = useNotify()
  const [pending, start] = useTransition()
  const [open, setOpen] = useState(false)

  const run = () =>
    start(async () => {
      const result = await action()
      setOpen(false)
      if (result.error) notify.error(result.error)
      else if (result.done) notify.success(result.done)
      router.refresh()
    })

  return (
    <>
      <Button
        label={label}
        variant={variant}
        size={size}
        icon={icon}
        isIconOnly={iconOnly}
        isLoading={pending && !confirm}
        onClick={confirm ? () => setOpen(true) : run}
      />
      {confirm && (
        <AlertDialog
          isOpen={open}
          onOpenChange={setOpen}
          title={confirm.title}
          description={confirm.description}
          actionLabel={confirm.action}
          actionVariant={confirm.destructive ? "destructive" : "primary"}
          isActionLoading={pending}
          onAction={run}
        />
      )}
    </>
  )
}
