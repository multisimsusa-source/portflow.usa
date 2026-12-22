"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import type { ActionState } from "@/lib/actions/admin"

type Confirm = { title: string; description: React.ReactNode; action: string; destructive?: boolean }

/** Runs one server action, optionally behind a confirmation, and reports the outcome as a toast. */
export function ActionButton({
  action,
  children,
  confirm,
  variant = "outline",
  size,
  label,
}: {
  action: () => Promise<ActionState>
  children: React.ReactNode
  confirm?: Confirm
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: React.ComponentProps<typeof Button>["size"]
  /** Accessible name, for icon-only buttons. */
  label?: string
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [open, setOpen] = useState(false)

  const run = () =>
    start(async () => {
      const result = await action()
      setOpen(false)
      if (result.error) toast.add({ title: result.error, type: "error" })
      else if (result.done) toast.add({ title: result.done, type: "success" })
      router.refresh()
    })

  const iconOnly = size?.startsWith("icon")
  const content = iconOnly ? (pending ? <Spinner /> : children) : (
    <>
      {pending && <Spinner data-icon="inline-start" />}
      {children}
    </>
  )

  if (!confirm) {
    return (
      <Button type="button" variant={variant} size={size} disabled={pending} onClick={run} aria-label={label}>
        {content}
      </Button>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button type="button" variant={variant} size={size} disabled={pending} aria-label={label} />}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirm.title}</AlertDialogTitle>
          <AlertDialogDescription>{confirm.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={confirm.destructive ? "destructive" : "default"}
            disabled={pending}
            onClick={(e) => {
              e.preventDefault()
              run()
            }}
          >
            {pending && <Spinner data-icon="inline-start" />}
            {confirm.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
