"use client"

import { useEffect, useRef } from "react"
import { Banner } from "@astryxdesign/core/Banner"

type Tone = "error" | "success" | "warning" | "info"

/**
 * A form-level message above a form's fields: an action that failed as a whole ("The account
 * could not be created"), as opposed to a field problem, which sits under its field.
 * After a submit, pass `isFocusOnMount` so the alert takes keyboard focus and someone who
 * pressed Save starts from it. Leave it off for alerts that appear while typing (a balance
 * that runs short), which must never pull focus out of the field. It enters with a short rise
 * (none under Reduce Motion).
 * `tone="success"` stays for older callers; new code reports success with a toast.
 */
export function FormAlert({
  tone = "error",
  title,
  children,
  isFocusOnMount = false,
}: {
  tone?: Tone
  /** With a title, `children` is the line under it. */
  title?: string
  children: React.ReactNode
  isFocusOnMount?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!isFocusOnMount) return
    const el = ref.current
    if (!el) return
    el.focus({ preventScroll: true })
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" })
  }, [isFocusOnMount])
  return (
    <div ref={ref} tabIndex={-1} className="motion-enter rounded-lg outline-none focus-visible:outline-2">
      <Banner
        role={tone === "error" || tone === "warning" ? "alert" : "status"}
        status={tone}
        title={title ?? children}
        description={title ? children : undefined}
        collapsible={false}
      />
    </div>
  )
}
