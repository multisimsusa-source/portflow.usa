"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { useNotify } from "@/components/patterns/notify"
import { thrownMessage } from "@/lib/errors"

/** `warning`: it worked, with a part that didn't (shown as a warning toast that stays). */
export type ActionResult = { error?: string; done?: string; warning?: string }
export type Confirm = {
  title: string
  /** The consequence, spelled out: what changes, who is told, whether it can be undone. */
  description: string
  /** The dialog's action, named for what it does ("Switch off", not "OK"). */
  action: string
  destructive?: boolean
}

/**
 * Runs one server action, optionally behind a confirmation, reports the outcome as a toast and
 * refreshes the page's data. A failure that throws (offline, a deploy) becomes a safe sentence.
 * Icon-only buttons always carry their name as a tooltip.
 */
export function ActionButton({
  action,
  label,
  confirm,
  variant = "secondary",
  size,
  icon,
  iconOnly,
  isDisabled,
  disabledReason,
  onDone,
}: {
  action: () => Promise<ActionResult>
  /** Visible text; the accessible name and tooltip when `iconOnly`. */
  label: string
  confirm?: Confirm
  variant?: "primary" | "secondary" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  icon?: React.ReactNode
  iconOnly?: boolean
  isDisabled?: boolean
  /** Why it can't be used right now; the tooltip while disabled. */
  disabledReason?: string
  /** After a result without an error, before the refresh. */
  onDone?: () => void
}) {
  const router = useRouter()
  const notify = useNotify()
  const [pending, start] = useTransition()
  useLoadSignal(pending)
  const [open, setOpen] = useState(false)

  const run = () =>
    start(async () => {
      let result: ActionResult
      try {
        result = await action()
      } catch (error) {
        result = { error: thrownMessage(error) }
      }
      setOpen(false)
      if (result.error) notify.error(result.error)
      else {
        if (result.warning) notify.warning(result.warning)
        else if (result.done) notify.success(result.done)
        onDone?.()
      }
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
        tooltip={isDisabled && disabledReason ? disabledReason : iconOnly ? label : undefined}
        isDisabled={isDisabled}
        isLoading={pending && !confirm}
        onClick={confirm ? () => setOpen(true) : run}
      />
      {confirm && (
        <AlertDialog
          isOpen={open}
          onOpenChange={(next) => !pending && setOpen(next)}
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
