import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { cn } from "@/lib/utils"

/** Map hues by position: carrier identity cycles through the map palette. */
const fields = [
  "bg-map-1 text-map-ink-1",
  "bg-map-2 text-map-ink-2",
  "bg-map-3 text-map-ink-3",
  "bg-map-4 text-map-ink-4",
  "bg-map-5 text-map-ink-5",
] as const

const mapField = (index: number) => fields[index % fields.length]

const initials = (name: string) =>
  name
    .replace(/&/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")

/** Carrier logos shipped in public/carriers, used when the owner hasn't uploaded one. */
const bundled = new Set(["t-mobile", "verizon", "att", "boost-mobile", "us-cellular", "metro"])

/** True when the carrier has a logo shipped with the site (shown until one is uploaded). */
export const hasBundledLogo = (slug: string) => bundled.has(slug)

/** A carrier's logo on white (uploaded, else bundled), or its initials on its map tile. */
export function CarrierMark({
  name,
  slug,
  logoUrl: uploaded,
  index,
  size = "md",
  className,
}: {
  name: string
  /** The carrier's slug; picks the bundled logo when nothing is uploaded. */
  slug?: string
  logoUrl: string | null
  index: number
  size?: "sm" | "md" | "lg"
  className?: string
}) {
  const logoUrl = uploaded ?? (slug && bundled.has(slug) ? `/carriers/${slug}.svg` : null)
  const box = { sm: "size-8 text-[0.6875rem]", md: "size-11 text-sm", lg: "size-16 text-lg" }[size]
  // Carrier logos are wide wordmarks; give them a landscape frame so they read at small sizes.
  const frame = { sm: "h-8 w-14 px-1.5", md: "h-11 w-20 px-2", lg: "h-16 w-28 px-3" }[size]
  if (logoUrl) {
    return (
      // design-check-ignore: carrier logos are drawn for a white ground in both themes
      <HStack as="span" justify="center" align="center" className={cn("shrink-0 overflow-hidden rounded-md border bg-white py-1", frame, className)}>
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
    >
      {initials(name)}
    </HStack>
  )
}

/**
 * A carrier's name that never breaks at its own hyphen ("T-" / "Mobile"): hyphenated words
 * stay whole, and the name still wraps between words in a narrow column.
 */
export function CarrierName({ name }: { name: string }) {
  return name.split(/(\s+)/).map((part, i) =>
    part.includes("-") ? (
      <Text key={i} type="inherit" color="inherit" className="whitespace-nowrap">
        {part}
      </Text>
    ) : (
      part
    )
  )
}
