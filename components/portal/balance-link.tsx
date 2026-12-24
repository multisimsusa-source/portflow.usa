"use client"

import { Button } from "@astryxdesign/core/Button"
import { Icon } from "@astryxdesign/core/Icon"
import { WalletIcon } from "lucide-react"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ValueChange } from "@/components/patterns/value-change"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/** The wallet balance at the top of the side nav: mono, danger ink at zero or below, opens the wallet. */
export function BalanceLink({
  balanceCents,
  isCompact = false,
  isIconOnly = false,
}: {
  balanceCents: number
  /** The phone bar: label over figure, no box. */
  isCompact?: boolean
  /** The folded rail: a wallet button that names the balance in its tooltip. */
  isIconOnly?: boolean
}) {
  const empty = balanceCents <= 0
  if (isIconOnly)
    return (
      <Button
        href="/portal/wallet"
        variant="ghost"
        isIconOnly
        icon={<Icon icon={WalletIcon} className={cn(empty && "text-danger-ink")} />}
        label={`Balance ${money(balanceCents)}, open wallet`}
        tooltip={`Balance ${money(balanceCents)}`}
      />
    )
  if (isCompact)
    return (
      <Link
        href="/portal/wallet"
        color="inherit"
        label={`Balance ${money(balanceCents)}, open wallet`}
        className="flex min-h-11 items-center rounded-md px-2 hover:bg-muted"
      >
        <VStack gap={0} hAlign="end">
          <Text type="supporting" size="xsm">
            Balance
          </Text>
          <Text weight="semibold" size="sm" color="inherit" className={cn("num", empty && "text-danger-ink")}>
            <ValueChange value={balanceCents}>{money(balanceCents)}</ValueChange>
          </Text>
        </VStack>
      </Link>
    )
  return (
    <Link
      href="/portal/wallet"
      color="inherit"
      label={`Balance ${money(balanceCents)}, open wallet`}
      className="block rounded-lg border bg-card px-3 py-2.5 transition-colors hover:bg-canvas focus-visible:bg-canvas"
    >
      <VStack gap={0.5}>
        <Text type="supporting" size="xsm">
          Balance
        </Text>
        <Text weight="semibold" size="lg" color="inherit" className={cn("num leading-tight", empty && "text-danger-ink")}>
          <ValueChange value={balanceCents}>{money(balanceCents)}</ValueChange>
        </Text>
        {empty && (
          <Text type="supporting" size="xsm">
            Add funds to order
          </Text>
        )}
      </VStack>
    </Link>
  )
}
