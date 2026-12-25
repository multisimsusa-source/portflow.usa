"use client"

import { useEffect, useRef, useState } from "react"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"

import type { Confirm } from "@/components/patterns/action-button"

/**
 * A server-action form that asks before it submits, for money and other changes that can't be
 * undone (removing wallet funds). Every way of submitting (the button, Enter in a field) opens
 * the same AlertDialog; only its action button sends the form. `confirm` may read what was
 * typed ("Remove $50.00?"); return null to submit without asking (an empty form the server
 * will reject field by field anyway).
 */
export function ConfirmForm({
  action,
  confirm,
  children,
  className,
  formRef,
}: {
  action: (form: FormData) => void
  confirm: Confirm | ((form: FormData) => Confirm | null)
  children: React.ReactNode
  className?: string
  formRef?: React.RefObject<HTMLFormElement | null>
}) {
  const own = useRef<HTMLFormElement>(null)
  const ref = formRef ?? own
  const approved = useRef(false)
  const [asking, setAsking] = useState<Confirm | null>(null)

  const submit = () => {
    approved.current = true
    ref.current?.requestSubmit()
  }

  return (
    <>
      <form
        ref={ref}
        action={action}
        noValidate
        className={className}
        onSubmit={(e) => {
          if (approved.current) {
            approved.current = false
            return
          }
          const c =
            typeof confirm === "function"
              ? confirm(new FormData(e.currentTarget))
              : confirm
          // Nothing to confirm: let this submit go through. (requestSubmit() from inside the
          // form's own submit event is ignored by browsers, so it can't be re-sent here.)
          if (!c) return
          e.preventDefault()
          setAsking(c)
        }}
      >
        {children}
      </form>
      <AlertDialog
        isOpen={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        title={asking?.title ?? ""}
        description={asking?.description ?? ""}
        actionLabel={asking?.action ?? "Confirm"}
        actionVariant={asking?.destructive ? "destructive" : "primary"}
        onAction={() => {
          setAsking(null)
          submit()
        }}
      />
    </>
  )
}

/**
 * After a server result with field errors, moves focus to the first field marked invalid, so a
 * keyboard or screen reader user lands on what needs fixing. Give it the result state.
 */
export function useFocusFirstError(
  formRef: React.RefObject<HTMLElement | null>,
  state: { fieldErrors?: Record<string, string> }
) {
  useEffect(() => {
    if (!state.fieldErrors || !Object.keys(state.fieldErrors).length) return
    // Fields remount with the result (useResultKey), so look after that paint.
    const id = requestAnimationFrame(() => {
      const field = formRef.current?.querySelector<HTMLElement>(
        '[aria-invalid="true"]'
      )
      field?.focus()
    })
    return () => cancelAnimationFrame(id)
  }, [state, formRef])
}
