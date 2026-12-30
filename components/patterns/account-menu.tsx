"use client"

import { useTransition } from "react"
import { Avatar } from "@astryxdesign/core/Avatar"
import { DropdownMenu } from "@astryxdesign/core/DropdownMenu"
import { Icon } from "@astryxdesign/core/Icon"
import { Item } from "@astryxdesign/core/Item"
import { ChevronsUpDownIcon, LogOutIcon, MoonIcon, SunIcon, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { signOut } from "@/lib/actions/auth"
import { cn } from "@/lib/utils"

export type AccountLink = { label: string; href: string; icon: LucideIcon }

/**
 * The foot of the portal and console navs: who is signed in (name over business or role), with
 * the theme, the person's own pages and sign out in a menu above it. The whole row is the
 * trigger, so the name gets the full width. On the folded icon rail, the avatar alone.
 */
export function AccountMenu({
  name,
  description,
  links = [],
  isCollapsed = false,
}: {
  name: string
  description: string
  links?: AccountLink[]
  isCollapsed?: boolean
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const [leaving, start] = useTransition()
  useLoadSignal(leaving)
  const dark = resolvedTheme === "dark"
  const items = [
    {
      label: dark ? "Light theme" : "Dark theme",
      icon: <Icon icon={dark ? SunIcon : MoonIcon} size="sm" />,
      endContent: <kbd className="num text-xs text-muted-foreground">D</kbd>,
      onClick: () => setTheme(dark ? "light" : "dark"),
    },
    ...links.map((l) => ({ label: l.label, icon: <Icon icon={l.icon} size="sm" />, href: l.href })),
    { type: "divider" as const },
    {
      label: leaving ? "Signing out" : "Sign out",
      icon: <Icon icon={LogOutIcon} size="sm" />,
      isDisabled: leaving,
      onClick: () => start(() => signOut()),
    },
  ]
  return (
    <DropdownMenu
      items={items}
      placement="above"
      menuWidth={224}
      renderTrigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`Account: ${name}, ${description}`}
          className={cn(
            "frame-account cursor-pointer rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            isCollapsed ? "mx-auto p-1.5" : "w-full p-1"
          )}
        >
          {isCollapsed ? (
            <Avatar name={name} size={36} tooltip={false} />
          ) : (
            <Item
              as="span"
              density="compact"
              label={name}
              description={description}
              labelLines={1}
              descriptionLines={1}
              startContent={<Avatar name={name} size={36} tooltip={false} />}
              endContent={<Icon icon={ChevronsUpDownIcon} size="sm" color="secondary" />}
            />
          )}
        </button>
      )}
    />
  )
}
