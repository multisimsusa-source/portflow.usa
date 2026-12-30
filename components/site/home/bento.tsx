import Image from "next/image"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Glyph, type GlyphName } from "@/components/patterns/glyph"
import { Container } from "@/components/site/layout"
import { SectionTitle } from "@/components/site/section"

/** Made-up numbers (555-01xx) for the drawing of an export; the middle column is the one being copied. */
const sheet = [
  ["312", "(312) 555-0147", "60601"],
  ["312", "(312) 555-0152", "60601"],
  ["312", "(312) 555-0163", "60601"],
  ["312", "(312) 555-0178", "60601"],
  ["312", "(312) 555-0184", "60601"],
  ["312", "(312) 555-0191", "60601"],
]

const ledger: { icon: GlyphName; label: string }[] = [
  { icon: "arrowDown", label: "Top-up" },
  { icon: "layers", label: "Order" },
  { icon: "refund", label: "Refund" },
]

/**
 * Why dealers order here, as one overlapping spread rather than a grid of tiles: a photograph off
 * the left edge of the window with the title set over it, a lit slab laid across its corner, then
 * a sheet of numbers and a pile of wallet slips on the open ground.
 */
export function Bento() {
  return (
    <section className="overflow-x-clip pb-20 md:pb-28">
      <Container className="relative z-10">
        <SectionTitle className="story-bulk-title">Built for dealers who order in bulk</SectionTitle>
      </Container>
      <ul className="-mt-10 md:-mt-[8vw] md:grid md:grid-cols-12">
        <li className="story-cut relative isolate min-h-136 overflow-clip md:col-span-8 md:col-start-1 md:row-start-1 md:min-h-[max(38rem,54vw)]">
          <div data-parallax className="absolute inset-0 -z-10">
            <Image
              src="/images/hero-phones.jpg"
              alt="A dealer checks a list on a tablet in front of a wall of phones"
              fill
              sizes="(min-width: 768px) 67vw, 100vw"
              className="object-cover"
            />
          </div>
          <div aria-hidden className="story-bulk-shade absolute inset-0 -z-10" />
          <VStack gap={3} vAlign="end" className="absolute inset-0 px-5 pb-20 md:px-8 md:pb-16 xl:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
            <Heading level={3} className="heading-section max-w-lg">
              Numbers arrive as they&apos;re filled
            </Heading>
            <Text as="p" className="max-w-md text-lg md:max-w-[42vw] lg:max-w-md leading-relaxed">
              Each number shows up in your portal as soon as it&apos;s ready. You don&apos;t wait for the whole order.
            </Text>
          </VStack>
        </li>
        <li className="relative z-10 mx-5 -mt-10 md:col-span-6 md:col-start-7 md:row-start-1 md:mx-0 md:mt-0 md:mb-[-7rem] md:self-end">
          <span aria-hidden className="figure story-one absolute right-4 bottom-[58%] z-10 md:right-[8%] md:bottom-[42%]">
            1
          </span>
          <VStack gap={3} vAlign="end" className="surface-bright story-cut min-h-80 p-7 pr-24 md:min-h-96 md:p-12 md:pr-[38%]">
            <Heading level={3} className="heading-section">
              No minimum order
            </Heading>
            <Text as="p" className="max-w-measure-lead text-lg leading-relaxed">
              Order one number or hundreds. Each order covers one carrier and one area code.
            </Text>
          </VStack>
        </li>
      </ul>
      <Container>
        <ul className="grid gap-20 pt-20 md:grid-cols-12 md:gap-10 md:pt-48">
          <li className="md:col-span-7">
            <div aria-hidden className="story-sheet">
              <div className="grid grid-cols-[1fr_2.6fr_1.2fr] gap-1.5">
                {sheet.map((row) =>
                  row.map((cell, i) => (
                    <span
                      key={`${row[1]}-${i}`}
                      data-taken={i === 1 || undefined}
                      className="num story-sheet-cell rounded-sm px-3 py-2.5 text-sm font-semibold whitespace-nowrap md:px-5 md:text-xl"
                    >
                      {cell}
                    </span>
                  ))
                )}
              </div>
            </div>
            <Extra title="Copy or export">Copy a column or download Excel or CSV.</Extra>
          </li>
          <li className="group md:col-span-5 md:mt-28 lg:col-span-4 lg:col-start-9">
            <div aria-hidden className="story-ledger grid gap-3 pr-[20%]">
              {ledger.map((slip) => (
                <div key={slip.label} className="flex items-center justify-between p-5 md:p-6">
                  <Text className="heading-block">{slip.label}</Text>
                  <Glyph name={slip.icon} size="lg" />
                </div>
              ))}
            </div>
            <Extra title="Prepaid wallet">Every top-up, order and refund is listed.</Extra>
          </li>
        </ul>
      </Container>
    </section>
  )
}

function Extra({ title, children }: { title: string; children: string }) {
  return (
    <VStack data-reveal gap={3} className="relative mt-10 md:mt-20">
      <Heading level={3} className="heading-section">
        {title}
      </Heading>
      <Text as="p" color="secondary" className="text-lg leading-relaxed md:text-xl">
        {children}
      </Text>
    </VStack>
  )
}
