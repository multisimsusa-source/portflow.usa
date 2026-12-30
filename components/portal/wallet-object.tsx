import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { FitFigure } from "@/components/portal/bento"

/**
 * The wallet as a thing: the balance card standing out of its pocket, the way to add funds
 * printed on the pocket. `trend` is the balance after each entry on the first page of the
 * history, oldest first; the history below holds the same figures as text.
 */
export function WalletObject({
  balanceCents,
  holder,
  trend,
  children,
}: {
  balanceCents: number
  holder: string
  trend: number[]
  children: React.ReactNode
}) {
  return (
    <VStack className="portal-wallet">
      <VStack as="dl" className="surface-bright portal-wallet-card">
        <BalanceTrend points={trend} />
        <VStack className="relative sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
          <dt>
            <Text size="lg" weight="semibold" color="inherit">
              Balance
            </Text>
          </dt>
          <dd>
            <Text weight="medium" color="inherit" className="wrap-anywhere">
              {holder}
            </Text>
          </dd>
        </VStack>
        <dd className="relative mt-auto pt-8">
          <FitFigure cents={balanceCents} size="xl" />
        </dd>
        <dd className="relative pt-3">
          <Text weight="medium" color="inherit">
            {balanceCents <= 0 ? "Add funds to order" : "Orders are paid from this balance"}
          </Text>
        </dd>
      </VStack>
      <VStack className="surface-navy portal-wallet-pocket">{children}</VStack>
    </VStack>
  )
}

/** The balance after each recent entry as a step line across the card; decoration for figures given below. */
function BalanceTrend({ points }: { points: number[] }) {
  const top = Math.max(...points, 0)
  if (points.length < 3 || top <= 0) return null
  const step = 100 / (points.length - 1)
  const y = (cents: number) => (100 - (Math.max(0, cents) / top) * 88).toFixed(2)
  const line = points.map((p, i) => (i === 0 ? `M0 ${y(p)}` : `H${(i * step).toFixed(2)}V${y(p)}`)).join("")
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="portal-wallet-trend">
      <path d={`${line}V100H0Z`} className="portal-trend-fill" />
      <path d={line} className="portal-trend-line" />
    </svg>
  )
}
