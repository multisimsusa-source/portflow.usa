"use client"

import { useId, useState, type CSSProperties } from "react"
import Image from "next/image"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"

import { Glyph, type GlyphName } from "@/components/patterns/glyph"

export type Slice = { title: string; body: string; icon: GlyphName; image: string }

/**
 * Four photographs behind slanted doors, edge to edge (stacked on phones): one is always open and
 * takes the room. Every photograph fills the whole stage and only its opening moves (clip-path), so
 * nothing is laid out again. Opens on hover with a mouse, and on click, tap or Enter everywhere.
 */
export function AccountSlices({ items }: { items: Slice[] }) {
  const [open, setOpen] = useState(0)
  const id = useId()
  return (
    <ul className="story-slices" style={{ "--count": items.length } as CSSProperties}>
      {items.map((item, i) => (
        <li
          key={item.title}
          data-place={i === open ? "open" : i < open ? "before" : "after"}
          style={{ "--n": i } as CSSProperties}
          onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(i)}
          className="story-slice"
        >
          <div className="story-slice-photo absolute inset-0">
            <Image src={item.image} alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div aria-hidden className="story-slice-shade absolute inset-0" />
          <Heading level={3}>
            <button
              type="button"
              aria-expanded={i === open}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(i)}
              className="story-slice-button absolute inset-0 text-start"
            >
              <span aria-hidden className="story-slice-tab">
                <span className="story-slice-icon step-tile cut-sm grid size-12 place-items-center rounded-sm md:size-14">
                  <Glyph name={item.icon} size="md" />
                </span>
                <span className="story-slice-name">{item.title}</span>
              </span>
              <span className="story-slice-words">
                <span className="story-slice-title">{item.title}</span>
                {/* Keeps the title standing clear of the sentence under it, which is set below. */}
                <span aria-hidden className="mt-4 block h-20 md:h-16" />
              </span>
            </button>
          </Heading>
          <div id={`${id}-${i}`} aria-hidden={i !== open} className="story-slice-words pointer-events-none">
            <Text as="p" className="block h-20 max-w-xl text-lg leading-relaxed md:h-16 md:text-xl">
              {item.body}
            </Text>
          </div>
        </li>
      ))}
    </ul>
  )
}
