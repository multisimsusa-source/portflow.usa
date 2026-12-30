import type { CSSProperties } from "react"
import Image from "next/image"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"

import { Container } from "@/components/site/layout"

/** What comes with the number, and how far below it each one hangs. */
const values = [
  { label: "Account number", value: "4471 0923", drop: "1rem", place: "col-span-2 md:col-span-5" },
  { label: "PIN", value: "8215", drop: "7rem", isBig: true, place: "md:col-span-4" },
  { label: "Zip code", value: "60601", drop: "3.5rem", place: "md:col-span-3" },
]

/** What a dealer gets, said once in very large type, then shown as one delivered line as wide as the window (made-up values). */
export function DeliveredLine() {
  return (
    <section className="overflow-x-clip pt-24 pb-20 md:pt-44 md:pb-36">
      <Container>
        <Heading level={2} className="heading-statement story-statement">
          <span data-scrub-text>
            Each number arrives
            <InlinePhoto src="/images/hands-phone.jpg" />
            with everything you need
            <InlinePhoto src="/images/sim-card.jpg" />
            to port it.
          </span>
        </Heading>
        <figure className="story-delivered relative isolate mt-16 md:mt-28">
          <div aria-hidden className="story-number-beam" />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-12 md:gap-y-0">
            <div className="col-span-full">
              <dt>
                <Text weight="semibold" className="text-lg md:text-2xl">
                  Phone number
                </Text>
              </dt>
              <dd className="num story-number mt-3 md:mt-5 md:whitespace-nowrap">
                <span className="text-brand">(312)</span> <span className="whitespace-nowrap">555-0147</span>
              </dd>
            </div>
            {values.map((item) => (
              <div key={item.label} className={`story-hang md:mt-4 ${item.place}`} style={{ "--drop": item.drop } as CSSProperties}>
                <dt>
                  <Text weight="semibold" className="text-lg md:text-xl">
                    {item.label}
                  </Text>
                </dt>
                <dd data-big={item.isBig} className="num story-hang-value mt-2">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <figcaption className="mt-10 md:mt-14">
            <Text color="secondary">Example, not a real number.</Text>
          </figcaption>
        </figure>
      </Container>
    </section>
  )
}

/** A small photograph set inside the sentence, at the height of its letters. */
function InlinePhoto({ src }: { src: string }) {
  return (
    <span aria-hidden className="cut-sm relative mx-[0.14em] inline-block h-[0.74em] w-[1.7em] overflow-hidden rounded-md align-[-0.04em]">
      <Image src={src} alt="" fill sizes="240px" className="object-cover" />
    </span>
  )
}
