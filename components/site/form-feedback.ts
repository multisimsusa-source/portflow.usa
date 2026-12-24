"use client"

import { useEffect, type RefObject } from "react"
import { unstable_rethrow } from "next/navigation"

type Result = { error?: string; fieldErrors?: Record<string, string>; values?: Record<string, string> }

/** Said when the request never reached the server: offline, or the connection dropped. */
export const offlineMessage = "We could not reach Portflow. Check your connection and try again; what you typed is still here."

/**
 * Wrap a Server Action for useActionState so a dropped connection comes back as a form message
 * (with what was typed) instead of the error page. Next's own redirects still pass through.
 */
export function withOfflineGuard<S extends Result>(action: (state: S, form: FormData) => Promise<S>, keep: string[] = []) {
  return async (state: S, form: FormData): Promise<S> => {
    try {
      return await action(state, form)
    } catch (error) {
      unstable_rethrow(error)
      const values: Record<string, string> = {}
      for (const key of keep) values[key] = key === "carriers" ? form.getAll(key).map(String).filter(Boolean).join(", ") : String(form.get(key) ?? "")
      return { ...state, error: offlineMessage, fieldErrors: undefined, values } as S
    }
  }
}

/**
 * After a failed submit, move focus to the first field marked invalid so its label and error are
 * read out; with only a form-level problem, focus `fallback` (the password on sign in) or the
 * message itself. Runs once per result.
 */
export function useErrorFocus(form: RefObject<HTMLFormElement | null>, state: Result, fallback?: string) {
  useEffect(() => {
    const root = form.current
    if (!root || (!state.error && !state.fieldErrors)) return
    const invalid = root.querySelector<HTMLElement>("[aria-invalid='true']")
    if (invalid) {
      invalid.focus()
      return
    }
    if (state.error && fallback) root.querySelector<HTMLElement>(`[name="${fallback}"]`)?.focus()
  }, [form, state, fallback])
}
