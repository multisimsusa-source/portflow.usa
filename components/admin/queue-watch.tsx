"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Switch } from "@astryxdesign/core/Switch"

import {
  isSoundOn,
  playChime,
  setSoundOn,
  unlockAudioOnFirstClick,
  useSoundOn,
  useSoundUnchosen,
} from "@/components/admin/queue-sound"
import { useNotify } from "@/components/patterns/notify"
import { orderRef } from "@/lib/format"
import { getRealtimeClient } from "@/lib/supabase/browser"

type LiveState = "connecting" | "live" | "lost"

/**
 * Listens to the private "queue" broadcast for the whole console. Any change (an order joins
 * or leaves the queue, or is partly filled or refunded) refreshes the page data, which keeps
 * the waiting counter in the nav right. A newly queued order rings the chime when it is on and
 * says so in a toast. Returns whether live updates have stopped, for the shell's banner: a lost
 * connection (offline, Realtime down) is shown, never silent, because a queue that stops
 * updating looks exactly like an empty one.
 */
export function useQueueWatch(): boolean {
  const router = useRouter()
  const notify = useNotify()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Only a loss (and the way back) changes the page, so the shell draws again for nothing else:
  // not for the first connection, and not for a page change.
  const [isLost, setLost] = useState(false)
  const was = useRef(false)

  useEffect(() => unlockAudioOnFirstClick(), [])

  useEffect(() => {
    let cleanup = () => {}
    let cancelled = false
    const setState = (state: LiveState) => setLost(state === "lost")
    const offline = () => setState("lost")
    window.addEventListener("offline", offline)
    getRealtimeClient()
      .then((supabase) => {
        if (cancelled) return
        const channel = supabase
          .channel("queue", { config: { private: true } })
          .on("broadcast", { event: "queue_changed" }, ({ payload }) => {
            const { arrived, number } = (payload ?? {}) as { arrived?: boolean; number?: number }
            if (arrived) {
              if (isSoundOn()) playChime()
              // Names the order and opens its fill screen; without a number, the queue.
              notify.info(number ? `${orderRef(number)} joined the queue.` : "A new order is waiting in the queue.", {
                id: "queue-arrived",
                action: number
                  ? { label: "Open", href: `/admin/queue/${number}` }
                  : window.location.pathname === "/admin/queue"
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
    if (was.current && !isLost) {
      router.refresh()
      notify.success("Live updates are back on.", { id: "realtime" })
    }
    was.current = isLost
  }, [isLost, router, notify])

  return isLost
}

/**
 * Until someone chooses, a one-line prompt above the queue: the sound is off by default
 * (browsers need a click before audio can play), and a night agent should not have to find
 * the switch to hear new orders.
 */
export function QueueSoundPrompt() {
  const unchosen = useSoundUnchosen()
  if (!unchosen) return null
  return (
    <Banner
      className="motion-enter"
      status="info"
      title="Turn on sound so you hear new orders"
      description="A short chime plays in this browser when an order joins the queue."
      collapsible={false}
      endContent={
        <HStack gap={2} vAlign="center">
          <Button size="sm" variant="ghost" label="Not now" onClick={() => setSoundOn(false)} />
          <Button size="sm" variant="secondary" label="Turn on sound" onClick={() => setSoundOn(true)} />
        </HStack>
      }
    />
  )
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
