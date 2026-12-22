"use client"

import { useState } from "react"

/**
 * A key that changes with every action result, even when two results read the
 * same. Give it to a form's fields so they remount with what the server sent
 * back (typed values after an error, empty or fresh values after success).
 */
export function useResultKey(state: object) {
  const [seen, setSeen] = useState({ state, n: 0 })
  if (seen.state !== state) setSeen({ state, n: seen.n + 1 })
  return seen.state === state ? seen.n : seen.n + 1
}
