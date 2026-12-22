import { HStack } from "@astryxdesign/core/HStack"

import { cn } from "@/lib/utils"

/** Map hues by position: carrier identity cycles through the map palette. */
const fields = [
  "bg-map-1 text-map-ink-1",
  "bg-map-2 text-map-ink-2",
  "bg-map-3 text-map-ink-3",
  "bg-map-4 text-map-ink-4",
  "bg-map-5 text-map-ink-5",
] as const

export const mapField = (index: number) => fields[index % fields.length]

const initials = (name: string) =>
  name
    .replace(/&/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")

/** A carrier's logo on white, or its initials on its map tile when no logo is uploaded yet. */
export function CarrierMark({
  name,
  logoUrl,
  index,
  size = "md",
  className,
}: {
  name: string
  logoUrl: string | null
  index: number
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const box = { sm: "size-8 text-[0.6875rem]", md: "size-11 text-sm", lg: "size-16 text-lg" }[size]
  if (logoUrl) {
    return (
      // design-check-ignore: carrier logos are drawn for a white ground in both themes
      <HStack as="span" justify="center" align="center" className={cn("shrink-0 overflow-hidden rounded-md border bg-white p-1", box, className)}>
        {/* Logos are small uploaded files of unknown size; a plain img avoids remote-image config. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt={`${name} logo`} className="size-full object-contain" />
      </HStack>
    )
  }
  return (
    <HStack
      as="span"
      aria-hidden
      justify="center"
      align="center"
      className={cn("shrink-0 rounded-md font-bold tracking-tight", box, mapField(index), className)}
      style={{ fontVariationSettings: '"wdth" 112' }}
    >
      {initials(name)}
    </HStack>
  )
}
