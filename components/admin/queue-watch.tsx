"use client"

import { useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Switch } from "@astryxdesign/core/Switch"

import { isSoundOn, playChime, setSoundOn, unlockAudioOnFirstClick, useSoundOn } from "@/components/admin/queue-sound"
import { getRealtimeClient } from "@/lib/supabase/browser"

/**
 * Listens to the private "queue" broadcast for the whole console. Any change (an order joins
 * or leaves the queue, or is partly filled or refunded) refreshes the page data, which keeps
 * the waiting counter in the nav right. A newly queued order rings the chime when it is on.
 */
export function QueueWatch() {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => unlockAudioOnFirstClick(), [])

  useEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    getRealtimeClient().then((supabase) => {
      if (cancelled) return
      const channel = supabase
        .channel("queue", { config: { private: true } })
        .on("broadcast", { event: "queue_changed" }, ({ payload }) => {
          if ((payload as { arrived?: boolean })?.arrived && isSoundOn()) playChime()
          clearTimeout(timer.current)
          timer.current = setTimeout(() => router.refresh(), 400)
        })
        .subscribe((status, err) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") console.error(`[realtime] queue ${status}`, err?.message ?? "")
        })
      cleanup = () => supabase.removeChannel(channel)
    })
    return () => {
      cancelled = true
      clearTimeout(timer.current)
      cleanup()
    }
  }, [router])

  return null
}

/** The on/off switch for the new-order sound. Off until someone turns it on in this browser. */
export function QueueSoundSwitch() {
  const on = useSoundOn()
  return <Switch label="Sound for new orders" value={on} onChange={setSoundOn} size="sm" />
}
