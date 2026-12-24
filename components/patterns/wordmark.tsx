import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { cn } from "@/lib/utils"

/**
 * The client's PF mark, traced from their logo onto a 86 x 75 grid of 45 degree cuts
 * (the same shapes as public/brand/portflow-mark.svg). Navy parts take the ink colour,
 * so they turn light in dark mode; the emerald parts keep the logo's exact green.
 */
const navy = ["0,0 36,0 43,7 36,14 34,12 12,12", "12,15 12,38 23,38 12,49 12,63 0,75 0,27", "53,18 53,33 36,50 14,50 26,38 33,38"]
const green = ["53,0 86,0 74,12 56,12 35,33 35,18", "61,29 80,29 68,41 53,41 53,63 41,75 41,48"]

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

/** The logo lockup: the mark, then "PortFlow" in ink and "USA" in the logo's emerald, as in the client's logo. */
export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <HStack as="span" gap={2} align="center" className={cn("inline-flex text-foreground", className)}>
      <BrandMark className="h-6 sm:h-7" />
      <Text color="inherit" className="type-title text-base leading-none sm:text-lg">
        PortFlow
        {!compact && (
          <Text color="inherit" weight="normal" className="text-logo">
            USA
          </Text>
        )}
      </Text>
    </HStack>
  )
}
