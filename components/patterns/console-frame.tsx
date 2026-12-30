"use client"

import { useEffect, useRef, useState } from "react"
import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell"
import { HStack } from "@astryxdesign/core/HStack"
import { SideNav, SideNavCollapseButton } from "@astryxdesign/core/SideNav"
import { VStack } from "@astryxdesign/core/VStack"

import { CommandMenu, CommandTrigger, type Command, type CommandMenuHandle, type SearchIn } from "@/components/patterns/command-menu"
import { ThemeToggle } from "@/components/patterns/theme-toggle"

const SLIDE_MS = 240

/**
 * The lit slab behind the current nav item travels: when the selection moves, it slides out of the
 * item it left and stretches a little on the way. It watches Astryx's own mark (data-selected), so
 * the portal's nav, the console's, the rail and the phone drawer all share it. A second click while
 * it slides sends it on from where it is. Under Reduce Motion the slab is simply on the new item.
 */
function useNavLight(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current
    if (!el) return
    let slide: { run: Animation; y: number } | undefined
    // Only the mark itself is watched, so a page's own rows and refreshes never wake this.
    const watch = new MutationObserver((changes) => {
      let left: HTMLElement | undefined
      let next: HTMLElement | undefined
      for (const { target, oldValue } of changes) {
        if (!(target instanceof HTMLElement) || !target.classList.contains("astryx-side-nav-item")) continue
        if (target.dataset.selected === "selected") next = target
        else if (oldValue === "selected") left = target
      }
      if (!left || !next || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const from = left.getBoundingClientRect()
      const to = next.getBoundingClientRect()
      if (!from.height || !to.height) return
      // How far the last slide still had to go, when this one interrupts it.
      const rest = slide?.run.playState === "running" ? slide.y * (1 - (slide.run.effect?.getComputedTiming().progress ?? 1)) : 0
      const y = from.top + rest - to.top
      const stretch = 1 + Math.min(Math.abs(y) / 420, 0.7)
      const run = next.animate(
        [
          { transform: `translateY(${y}px)` },
          { transform: `translateY(${y * 0.6}px) scaleY(${stretch})`, offset: 0.4 },
          { transform: "none" },
        ],
        { duration: SLIDE_MS, easing: "cubic-bezier(0.16, 1, 0.3, 1)", pseudoElement: "::before" }
      )
      slide = { run, y }
    })
    watch.observe(el, { attributes: true, attributeOldValue: true, attributeFilter: ["data-selected"], subtree: true })
    return () => watch.disconnect()
  }, [root])
}

/**
 * The frame the dealer portal and the console share (`.console` in app/globals.css): the night
 * nav floating on the lit ground, a frosted command bar that stays over the page on desktop, and
 * the command menu (Cmd or Ctrl + K). Below 1024px the nav is a drawer and the search moves into
 * the phone bar.
 */
export function ConsoleFrame({
  label,
  brand,
  nav,
  topContent,
  account,
  barEnd,
  banner,
  commands,
  searches,
  orderHref,
  isPhone = false,
  children,
}: {
  /** Names the nav: "Console", "Portal". */
  label: string
  brand: (state: { isCollapsed: boolean; collapse: React.ReactNode; search: React.ReactNode }) => React.ReactNode
  nav: (isCollapsed: boolean) => React.ReactNode
  topContent?: (isCollapsed: boolean) => React.ReactNode
  account: (isCollapsed: boolean) => React.ReactNode
  /** The live figure or main action at the end of the command bar. */
  barEnd?: React.ReactNode
  banner?: React.ReactNode
  commands: Command[]
  searches: SearchIn[]
  orderHref: (number: number) => string
  isPhone?: boolean
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  // The menu keeps its own open state, so opening it never draws the frame and the nav again.
  const menu = useRef<CommandMenuHandle>(null)
  const root = useRef<HTMLDivElement>(null)
  useNavLight(root)
  // The collapse button sits by the wordmark (hasButton: false drops the nav's own).
  const collapsible = {
    isCollapsed: collapsed,
    onCollapsedChange: setCollapsed,
    hasButton: false,
    buttonLabel: collapsed ? "Expand navigation" : "Collapse navigation",
  }
  const trigger = <CommandTrigger onClick={() => menu.current?.open()} />

  return (
    <div ref={root} className="console frame">
      <AppShell
        variant="section"
        height="auto"
        mobileNav={{ breakpoint: "lg", defaultIsMobile: isPhone }}
        banner={banner}
        sideNav={
          <SideNav
            aria-label={label}
            collapsible={collapsible}
            header={brand({
              isCollapsed: collapsed,
              collapse: <SideNavCollapseButton collapsible={collapsible} label={collapsible.buttonLabel} size="sm" />,
              search: trigger,
            })}
            topContent={topContent?.(collapsed)}
            footer={<VStack className="frame-foot">{account(collapsed)}</VStack>}
          >
            {nav(collapsed)}
          </SideNav>
        }
      >
        <VStack className="mx-auto w-full max-w-shell px-4 pb-16 max-lg:pt-6 md:px-8 lg:px-6">
          <CommandBar trigger={trigger} end={barEnd} />
          {children}
        </VStack>
      </AppShell>
      <CommandMenu ref={menu} commands={commands} searches={searches} orderHref={orderHref} />
    </div>
  )
}

function CommandBar({ trigger, end }: { trigger: React.ReactNode; end?: React.ReactNode }) {
  const { isMobile } = useAppShellMobile()
  if (isMobile) return null
  return (
    <VStack className="frame-dock sticky top-0 z-20 pt-3 pb-10">
      <HStack gap={2} align="center" className="console-bar frame-bar rounded-2xl p-1.5">
        {trigger}
        {end}
        <ThemeToggle />
      </HStack>
    </VStack>
  )
}
