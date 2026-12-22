"use client"

import { useToast } from "@astryxdesign/core/Toast"

/** Short confirmations and failures after an action: `notify.success("Saved.")`. */
export function useNotify() {
  const show = useToast()
  return {
    success: (body: React.ReactNode) => show({ body, type: "info" }),
    error: (body: React.ReactNode) => show({ body, type: "error" }),
  }
}
