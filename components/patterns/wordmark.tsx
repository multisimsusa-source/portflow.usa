import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { markGreen as green, markNavy as navy } from "@/lib/brand-mark"
import { cn } from "@/lib/utils"

/**
 * The client's PF mark, traced from their logo onto a 86 x 75 grid of 45 degree cuts
 * (the same shapes as public/brand/portflow-mark.svg). Navy parts take the ink colour,
 * so they turn light in dark mode; the emerald parts keep the logo's exact green.
 */

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 86 75" aria-hidden focusable="false" className={cn("h-7 w-auto shrink-0", className)}>
      {navy.map((points) => (
        <polygon key={points} points={points} className="fill-foreground" />
      ))}
      {green.map((points) => (
        <polygon key={points} points={points} className="fill-logo" />
      ))}
    </svg>
  )
}

/**
 * The logo lockup: the mark, then "PortFlow" in ink and "USA" in emerald, as in the client's
 * logo. Read aloud as one name, "PortFlow USA". In dark mode "USA" takes the lighter emerald so
 * it holds its contrast on the dark ground.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <HStack as="span" gap={2} align="center" role="img" aria-label="PortFlow USA" className={cn("inline-flex text-foreground", className)}>
      <BrandMark className="h-6 sm:h-7" />
      <Text color="inherit" className="type-title text-base leading-none sm:text-lg">
        PortFlow
        <Text color="inherit" weight="normal" className="text-logo-word">
          USA
        </Text>
      </Text>
    </HStack>
  )
}

/**
 * The wordmark at the head of the portal and console navs, with the surface it opens under it
 * ("Dealer portal", "Owner console"). On the folded icon rail, the mark alone. `end` takes the
 * nav's collapse button: beside the wordmark when open, under the mark on the rail.
 */
export function ShellBrand({
  href,
  surface,
  isCollapsed = false,
  end,
}: {
  href: string
  surface: string
  isCollapsed?: boolean
  end?: React.ReactNode
}) {
  const brand = (
    // px-2 py-1 puts the wordmark on the side nav's 16px content line, with the nav icons.
    <Link href={href} color="inherit" label={`PortFlow USA ${surface}, home`} className="rounded-md px-2 py-1">
      {isCollapsed ? (
        <BrandMark />
      ) : (
        <VStack as="span" gap={1}>
          <Wordmark />
          <Text type="supporting" size="sm">
            {surface}
          </Text>
        </VStack>
      )}
    </Link>
  )
  if (!end) return brand
  return isCollapsed ? (
    <VStack gap={2} align="center">
      {brand}
      {end}
    </VStack>
  ) : (
    <HStack gap={2} justify="between" align="start" className="w-full">
      {brand}
      {end}
    </HStack>
  )
}
