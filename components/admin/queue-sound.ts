"use client"

import { useSyncExternalStore } from "react"

/**
 * The optional new-order sound: off by default, remembered per browser. A short two-note
 * chime made with the Web Audio API, no audio file. Browsers only allow sound after the
 * person has interacted with the page, so the context is (re)started on the first click.
 */

const KEY = "portflow:queue-sound"
const EVENT = "portflow:queue-sound-change"

let context: AudioContext | undefined

function audio() {
  if (typeof window === "undefined") return undefined
  context ??= new AudioContext()
  if (context.state === "suspended") void context.resume()
  return context
}

export function isSoundOn() {
  try {
    return window.localStorage.getItem(KEY) === "on"
  } catch {
    return false
  }
}

export function setSoundOn(on: boolean) {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off")
  } catch {}
  window.dispatchEvent(new Event(EVENT))
  if (on) {
    audio()
    playChime()
  }
}

/** "on", "off", or null when nobody has chosen in this browser yet. */
function soundChoice() {
  try {
    return window.localStorage.getItem(KEY)
  } catch {
    return "off"
  }
}

const subscribe = (change: () => void) => {
  window.addEventListener(EVENT, change)
  window.addEventListener("storage", change)
  return () => {
    window.removeEventListener(EVENT, change)
    window.removeEventListener("storage", change)
  }
}

/** True until someone in this browser has turned the sound on or off. False on the server. */
export function useSoundUnchosen() {
  return useSyncExternalStore(subscribe, () => soundChoice() === null, () => false)
}

export function useSoundOn() {
  return useSyncExternalStore(subscribe, isSoundOn, () => false)
}

/** Two soft sine notes, about a third of a second in all. */
export function playChime() {
  const ctx = audio()
  if (!ctx) return
  const start = ctx.currentTime + 0.01
  ;[880, 1320].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const t = start + i * 0.14
    osc.type = "sine"
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.2)
  })
}

/** Lets a later chime play: browsers keep audio locked until the page has been clicked. */
export function unlockAudioOnFirstClick() {
  const unlock = () => {
    if (isSoundOn()) audio()
    window.removeEventListener("pointerdown", unlock)
  }
  window.addEventListener("pointerdown", unlock)
  return () => window.removeEventListener("pointerdown", unlock)
}
