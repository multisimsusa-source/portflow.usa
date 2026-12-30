"use client"

import { useCallback, useEffect, useMemo, useRef } from "react"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Text } from "@astryxdesign/core/Text"
import { useToast } from "@astryxdesign/core/Toast"
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react"

/*
 * Portflow's feedback rules (DESIGN.md, Feedback):
 * - Toast: the transient result of an action that worked or failed with nothing to fix in a
 *   field (saved, copied, sent, exported, delivered). Success and info leave by themselves
 *   after 5 seconds; errors and warnings stay until closed. A warning is an action that worked
 *   with a part that didn't (the account was made, its invite email was not sent).
 * - Never a toast for a field problem (inline under the field) or a failed form submit
 *   (FormAlert above the form), and never with a PIN or account number in it.
 */

export type NotifyTone = "success" | "error" | "warning" | "info"
export type NotifyOptions = {
  /** One follow-up, for example "Open queue". A link when `href` is set. */
  action?: { label: string; href?: string; onClick?: () => void }
  /**
   * Same id replaces the toast in place instead of stacking a second one ("copy", "export").
   * Without one, an identical message replaces itself.
   */
  id?: string
  /** Another name for `id`, matching Astryx's own option. */
  uniqueID?: string
  /** Keep it until closed (errors always are). */
  isPersistent?: boolean
}

const glyph: Record<NotifyTone, { icon: LucideIcon; color: "success" | "error" | "warning" | "inherit" }> = {
  success: { icon: CircleCheckIcon, color: "success" },
  // On the red error surface the glyph takes the text colour; the ground already says error.
  error: { icon: CircleAlertIcon, color: "inherit" },
  warning: { icon: TriangleAlertIcon, color: "warning" },
  info: { icon: InfoIcon, color: "inherit" },
}

/** The toast's message: a tone glyph that leads the words, so the tone never rests on colour alone. */
function ToastBody({ tone, children }: { tone: NotifyTone; children: React.ReactNode }) {
  const g = glyph[tone]
  return (
    <HStack as="span" gap={3} align="center" className="inline-flex">
      <HStack as="span" align="center" justify="center" className="frame-tone" data-tone={tone}>
        <Icon icon={g.icon} size="sm" color={g.color} />
      </HStack>
      <Text type="inherit" color="inherit" weight="medium">
        {children}
      </Text>
    </HStack>
  )
}

/**
 * Short confirmations and failures after an action: `notify.success("Saved.")`.
 * `notify.error(...)` and `notify.warning(...)` stay until closed; `notify.info(...)` for neutral
 * news (a new order arrived).
 */
export function useNotify() {
  const show = useToast()
  const showRef = useRef(show)
  useEffect(() => {
    showRef.current = show
  }, [show])

  const toast = useCallback((tone: NotifyTone, body: React.ReactNode, options: NotifyOptions = {}) => {
    const { action, isPersistent } = options
    const id = options.id ?? options.uniqueID
    let dismiss = () => {}
    dismiss = showRef.current({
      body: <ToastBody tone={tone}>{body}</ToastBody>,
      type: tone === "error" ? "error" : "info",
      isAutoHide: tone !== "error" && tone !== "warning" && !isPersistent,
      uniqueID: id ?? (typeof body === "string" ? `${tone}:${body}` : undefined),
      endContent: action ? (
        <Button
          size="sm"
          variant="ghost"
          label={action.label}
          href={action.href}
          onClick={() => {
            action.onClick?.()
            dismiss()
          }}
        />
      ) : undefined,
    })
    return dismiss
  }, [])

  return useMemo(
    () => ({
      success: (body: React.ReactNode, options?: NotifyOptions) => toast("success", body, options),
      error: (body: React.ReactNode, options?: NotifyOptions) => toast("error", body, options),
      warning: (body: React.ReactNode, options?: NotifyOptions) => toast("warning", body, options),
      info: (body: React.ReactNode, options?: NotifyOptions) => toast("info", body, options),
    }),
    [toast]
  )
}

/**
 * For `useActionState` forms: shows `state.done` as a success toast once per new result, and
 * runs `onDone` (reset fields, close a panel). Errors stay on the form (FormAlert, field errors).
 */
export function useDoneToast(state: { done?: string; warning?: string }, onDone?: () => void) {
  const notify = useNotify()
  const seen = useRef(state)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])
  useEffect(() => {
    if (seen.current === state) return
    seen.current = state
    if (state.warning) {
      notify.warning(state.warning)
      onDoneRef.current?.()
    } else if (state.done) {
      notify.success(state.done)
      onDoneRef.current?.()
    }
  }, [state, notify])
}
