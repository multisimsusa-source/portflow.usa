import { cn } from "@/lib/utils"

const letters = (name: string) => {
  const words = name.replace(/&/g, " ").split(/[\s-]+/).filter(Boolean)
  return ((words[0]?.[0] ?? "") + (words[1]?.[0] ?? "")).toUpperCase()
}

/** The same name always gets the same light. */
const tone = (name: string) => [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) % 6

/**
 * An account's face: its initials on a lit tile with the logo's cut, one of six lights chosen by
 * the name. Decorative; the name always stands beside it. An empty name shows the tile unlit.
 */
export function Face({ name, size = "md", className }: { name: string; size?: "md" | "lg" | "xl"; className?: string }) {
  const text = letters(name)
  return (
    <span aria-hidden data-tone={text ? tone(name) : "none"} data-size={size} className={cn("setup-face", className)}>
      {text}
    </span>
  )
}
