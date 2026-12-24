"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Switch } from "@astryxdesign/core/Switch"

import {
  isSoundOn,
  playChime,
  setSoundOn,
  unlockAudioOnFirstClick,
  useSoundOn,
} from "@/components/admin/queue-sound"
import { useNotify } from "@/components/patterns/notify"
import { getRealtimeClient } from "@/lib/supabase/browser"

export type LiveState = "connecting" | "live" | "lost"

/**
 * Listens to the private "queue" broadcast for the whole console. Any change (an order joins
 * or leaves the queue, or is partly filled or refunded) refreshes the page data, which keeps
 * the waiting counter in the nav right. A newly queued order rings the chime when it is on and
 * says so in a toast. Returns whether live updates are flowing, for the shell's banner: a lost
 * connection (offline, Realtime down) is shown, never silent, because a queue that stops
 * updating looks exactly like an empty one.
 */
export function useQueueWatch(): LiveState {
  const router = useRouter()
  const pathname = usePathname()
  const notify = useNotify()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const onQueue = useRef(pathname === "/admin/queue")
  const [state, setState] = useState<LiveState>("connecting")
  const was = useRef<LiveState>("connecting")

  useEffect(() => {
    onQueue.current = pathname === "/admin/queue"
  }, [pathname])

  useEffect(() => unlockAudioOnFirstClick(), [])

  useEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    const offline = () => setState("lost")
    window.addEventListener("offline", offline)
    getRealtimeClient()
      .then((supabase) => {
        if (cancelled) return
        const channel = supabase
          .channel("queue", { config: { private: true } })
          .on("broadcast", { event: "queue_changed" }, ({ payload }) => {
            if ((payload as { arrived?: boolean })?.arrived) {
              if (isSoundOn()) playChime()
              notify.info("A new order is waiting in the queue.", {
                id: "queue-arrived",
                action: onQueue.current
                  ? undefined
                  : { label: "Open queue", href: "/admin/queue" },
              })
            }
            clearTimeout(timer.current)
            timer.current = setTimeout(() => router.refresh(), 400)
          })
          .subscribe((status, err) => {
            if (cancelled) return
            if (status === "SUBSCRIBED") setState("live")
            else if (
              status === "CHANNEL_ERROR" ||
              status === "TIMED_OUT" ||
              status === "CLOSED"
            ) {
              setState("lost")
              if (status !== "CLOSED")
                console.error(`[realtime] queue ${status}`, err?.message ?? "")
            }
          })
        cleanup = () => supabase.removeChannel(channel)
      })
      .catch(() => !cancelled && setState("lost"))
    return () => {
      cancelled = true
      window.removeEventListener("offline", offline)
      clearTimeout(timer.current)
      cleanup()
    }
  }, [router, notify])

  // Back after a drop: catch up on what was missed and say so once.
  useEffect(() => {
    if (was.current === "lost" && state === "live") {
      router.refresh()
      notify.success("Live updates are back on.", { id: "realtime" })
    }
    was.current = state
  }, [state, router, notify])

  return state
}

/** The on/off switch for the new-order sound. Off until someone turns it on in this browser. */
export function QueueSoundSwitch() {
  const on = useSoundOn()
  return (
    <Switch
      label="Sound for new orders"
      value={on}
      onChange={setSoundOn}
      size="sm"
    />
  )
}
