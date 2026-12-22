"use client"

import { usePathname } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { TopNavItem, useTopNavRenderMode } from "@astryxdesign/core/TopNav"
import { VStack } from "@astryxdesign/core/VStack"
import { LogOutIcon, PlusIcon } from "lucide-react"

import { signOut } from "@/lib/actions/auth"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

export const portalNav = [
  { href: "/portal", label: "Home" },
  { href: "/portal/orders", label: "Orders" },
  { href: "/portal/wallet", label: "Wallet" },
  { href: "/portal/account", label: "Account" },
] as const

const isActive = (pathname: string, href: string) => (href === "/portal" ? pathname === href : pathname.startsWith(href))

/**
 * The portal's destinations. In the top bar they sit after the wordmark; on phones
 * AppShell moves them into the drawer, under the business name, with New order and
 * Sign out after them.
 */
export function PortalNav({ businessName }: { businessName: string }) {
  const pathname = usePathname()
  const drawer = useTopNavRenderMode() === "drawer"
  return (
    <>
      {drawer && (
        <Text weight="semibold" display="block" className="px-3 pt-2 pb-3">
          {businessName}
        </Text>
      )}
      {portalNav.map((item) => (
        <TopNavItem key={item.href} label={item.label} href={item.href} isSelected={isActive(pathname, item.href)} size="lg" />
      ))}
      {drawer && (
        <VStack gap={2} paddingBlockStart={6} paddingInline={3}>
          <Button label="New order" variant="primary" href="/portal/new" icon={<PlusIcon aria-hidden />} width="100%" />
          <form action={signOut}>
            <Button type="submit" label="Sign out" width="100%" />
          </form>
        </VStack>
      )}
    </>
  )
}

/** Balance always in view; New order and Sign out in the bar from tablet width up. */
export function PortalBarEnd({ balanceCents }: { balanceCents: number }) {
  const bar = useTopNavRenderMode() === "mobile-bar"
  return (
    <HStack gap={3} align="center">
      <Link href="/portal/wallet" color="inherit" label={`Balance ${money(balanceCents)}, wallet`} className="rounded-md px-2 py-1 hover:bg-muted">
        <VStack gap={0} hAlign="end">
          <Text type="supporting" size="xsm">
            Balance
          </Text>
          <Text weight="semibold" size="sm" color="inherit" className={cn("num", balanceCents <= 0 && "text-danger-ink")}>
            {money(balanceCents)}
          </Text>
        </VStack>
      </Link>
      {!bar && (
        <>
          <Button label="New order" variant="primary" href="/portal/new" icon={<PlusIcon aria-hidden />} />
          <form action={signOut}>
            <Button type="submit" label="Sign out" variant="ghost" isIconOnly tooltip="Sign out" icon={<LogOutIcon aria-hidden />} />
          </form>
        </>
      )}
    </HStack>
  )
}
