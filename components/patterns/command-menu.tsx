"use client"

import { useEffect, useImperativeHandle, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { CommandPalette, CommandPaletteInput } from "@astryxdesign/core/CommandPalette"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Kbd } from "@astryxdesign/core/Kbd"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import type { SearchableItem, SearchSource } from "@astryxdesign/core/Typeahead"
import { CornerDownLeftIcon, HashIcon, MoonIcon, SearchIcon, SunIcon, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { orderRef } from "@/lib/format"
import { cn } from "@/lib/utils"

/** One thing the command menu can do: open a page, or run something here. */
export type Command = {
  id: string
  label: string
  group: "Go to" | "Start" | "Look"
  icon: LucideIcon
  href: string
  /** Other words people type for it. */
  also?: string[]
}
/** A list the typed words can be searched in ("Search dealers for ..."). */
export type SearchIn = { label: string; href: (q: string) => string }

type Row = SearchableItem & { auxiliaryData: { group: string; icon: LucideIcon; href?: string } }

export type CommandMenuHandle = { open: () => void }

const THEME = "theme"

/**
 * The command menu (Cmd or Ctrl + K, or the bar's search button): pages, actions, an order by its
 * number, or a search in one of the lists. It only opens pages people already have; it reads and
 * changes nothing itself.
 */
export function CommandMenu({
  ref,
  commands,
  searches,
  orderHref,
}: {
  ref?: React.Ref<CommandMenuHandle>
  commands: Command[]
  searches: SearchIn[]
  /** Where an order number opens. */
  orderHref: (number: number) => string
}) {
  const router = useRouter()
  const [isOpen, setOpen] = useState(false)
  useImperativeHandle(ref, () => ({ open: () => setOpen(true) }), [])
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"

  // The shortcut works everywhere, also while typing in a field, as people expect of Cmd+K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return
      e.preventDefault()
      setOpen((open) => !open)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const source = useMemo<SearchSource<Row>>(() => {
    const rows: (Row & { words: string })[] = [
      ...commands.map((c) => ({
        id: c.href,
        label: c.label,
        words: [c.label, ...(c.also ?? [])].join(" ").toLowerCase(),
        auxiliaryData: { group: c.group, icon: c.icon, href: c.href },
      })),
      {
        id: THEME,
        label: dark ? "Light theme" : "Dark theme",
        words: "light dark theme colour color mode",
        auxiliaryData: { group: "Look", icon: dark ? SunIcon : MoonIcon },
      },
    ]
    return {
      bootstrap: () => rows,
      search: (query) => {
        const q = query.trim()
        if (!q) return rows
        const number = /^(?:pf-?)?(\d{3,9})$/i.exec(q)?.[1]
        const found: Row[] = number
          ? [{ id: orderHref(Number(number)), label: `Open order ${orderRef(Number(number))}`, auxiliaryData: { group: "Orders", icon: HashIcon, href: orderHref(Number(number)) } }]
          : []
        found.push(...rows.filter((r) => r.words.includes(q.toLowerCase())))
        found.push(
          ...searches.map((s) => ({ id: s.href(q), label: `${s.label} for "${q}"`, auxiliaryData: { group: "Search", icon: SearchIcon, href: s.href(q) } }))
        )
        return found
      },
    }
  }, [commands, searches, orderHref, dark])

  const choose = (id: string) => {
    if (id === THEME) return setTheme(dark ? "light" : "dark")
    router.push(id)
  }
  // Enter with nothing picked takes the first result for the words as typed, so "1042", Enter opens
  // the order. It asks the source again rather than the list, which may still show the last answer.
  const takeFirst = async (e: React.KeyboardEvent<HTMLDialogElement>) => {
    const input = e.target
    if (e.key !== "Enter" || e.nativeEvent.isComposing || !(input instanceof HTMLInputElement)) return
    if (input.getAttribute("aria-activedescendant") || !input.value.trim()) return
    const [first] = await source.search(input.value)
    if (!first) return
    setOpen(false)
    choose(first.id)
  }

  return (
    <CommandPalette
      onKeyDown={takeFirst}
      isOpen={isOpen}
      onOpenChange={setOpen}
      searchSource={source}
      label="Command menu"
      width={720}
      maxHeight={600}
      className="frame-palette"
      input={<CommandPaletteInput placeholder="Order number, page or name" />}
      onValueChange={choose}
      renderItem={(item) => (
        <HStack as="span" gap={3} align="center" className="w-full min-w-0">
          <VStack as="span" align="center" justify="center" className="frame-key">
            <Icon icon={item.auxiliaryData.icon} size="sm" color="inherit" />
          </VStack>
          <Text
            as="span"
            weight="semibold"
            color="inherit"
            className={cn("min-w-0 wrap-anywhere", item.auxiliaryData.group === "Orders" && "figure frame-jump")}
          >
            {item.label}
          </Text>
          <Icon icon={CornerDownLeftIcon} size="sm" color="inherit" className="frame-enter ml-auto" />
        </HStack>
      )}
    />
  )
}

/** The way into the command menu: a wide search field look on desktop, an icon on phones. */
export function CommandTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Search or jump to"
      aria-haspopup="dialog"
      className="frame-trigger group flex min-h-11 min-w-11 items-center justify-center gap-3 rounded-xl px-2 text-left text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring lg:flex-1 lg:justify-start"
    >
      <VStack as="span" align="center" justify="center" className="frame-key">
        <Icon icon={SearchIcon} size="sm" color="inherit" />
      </VStack>
      <Text as="span" weight="medium" color="inherit" className="max-lg:hidden">
        Search orders or jump to a page
      </Text>
      <Text as="span" color="inherit" className="ml-auto max-lg:hidden">
        <Kbd keys="mod+k" />
      </Text>
    </button>
  )
}
