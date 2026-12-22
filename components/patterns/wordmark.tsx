import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { cn } from "@/lib/utils"

/**
 * Provisional Portflow USA wordmark until the client's logo arrives: four ink tiles, one lit,
 * and the name. Swap this one file for the real logo.
 */
export function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <HStack as="span" gap={2} align="center" className={cn("inline-flex text-foreground", className)}>
      <span aria-hidden className="grid size-5 grid-cols-2 gap-px overflow-hidden rounded-sm">
        <span className="bg-foreground" />
        <span className="bg-foreground/25" />
        <span className="bg-foreground/25" />
        <span className="bg-foreground" />
      </span>
      <Text color="inherit" className="type-title text-[1.0625rem] leading-none">
        Portflow
        {!compact && (
          <Text weight="semibold" color="inherit" className="ml-1 font-mono text-[0.6875rem] tracking-normal text-muted-foreground">
            USA
          </Text>
        )}
      </Text>
    </HStack>
  )
}
