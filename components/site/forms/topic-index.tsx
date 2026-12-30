"use client"

import { useEffect, useRef, useState } from "react"
import { Text } from "@astryxdesign/core/Text"

import { cn } from "@/lib/utils"

/**
 * A page's sections as a live list: the one being read is lit. A column beside the text from lg
 * up; below that a strip that stays under the header and keeps the current section in view.
 */
export function TopicIndex({
  label,
  isLabelShown = false,
  size = "md",
  items,
  className,
}: {
  label: string
  isLabelShown?: boolean
  size?: "md" | "lg"
  items: { id: string; title: string; count?: number }[]
  className?: string
}) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id)
  const list = useRef<HTMLUListElement>(null)
  const ids = items.map((item) => item.id).join(" ")

  useEffect(() => {
    const byElement = new Map<Element, string>()
    for (const id of ids.split(" ")) {
      const section = document.getElementById(id)?.closest("section")
      if (section) byElement.set(section, id)
    }
    // A section is current while it crosses a thin band a third of the way down the screen.
    const seen = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting)
        if (entry) setActive(byElement.get(entry.target))
      },
      { rootMargin: "-32% 0px -66% 0px" }
    )
    for (const section of byElement.keys()) seen.observe(section)
    return () => seen.disconnect()
  }, [ids])

  useEffect(() => {
    const box = list.current
    const link = box?.querySelector<HTMLElement>("[aria-current]")
    if (!box || !link || box.scrollWidth <= box.clientWidth) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    box.scrollTo({ left: link.offsetLeft - (box.clientWidth - link.offsetWidth) / 2, behavior: still ? "auto" : "smooth" })
  }, [active])

  return (
    <nav aria-label={label} data-size={size} className={cn("info-index", className)}>
      {isLabelShown && (
        <Text type="supporting" className="mb-4 hidden lg:block">
          {label}
        </Text>
      )}
      <ul ref={list} className="info-index-list relative">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined} className="info-index-link">
              <span>{item.title}</span>
              {item.count !== undefined && <span className="num text-sm">{item.count}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
