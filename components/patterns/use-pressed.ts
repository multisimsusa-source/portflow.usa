"use client"

import { useState } from "react"

/**
 * For links that filter the page they are on (tabs, the status board): the one pressed lights at
 * once, while its list loads. It lapses when the page's own value changes. Give `press` the click:
 * one that opens a new tab changes nothing here.
 */
export function usePressed(value: string) {
  const [pressed, setPressed] = useState<{ from: string; value: string } | null>(null)
  const press = (event: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }, next: string) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) setPressed({ from: value, value: next })
  }
  return [pressed?.from === value ? pressed.value : value, press] as const
}
