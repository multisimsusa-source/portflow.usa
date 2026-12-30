import type { CSSProperties } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Container } from "@/components/site/layout"
import { MoreLink } from "@/components/site/more-link"
import { SectionTitle } from "@/components/site/section"
import { cn } from "@/lib/utils"

const steps = [
  {
    title: "Request access",
    body: "Send your business details and the carriers you need. We review every request.",
  },
  {
    title: "Add funds",
    body: "Pay us directly, for example by bank transfer, and we add the amount to your wallet.",
  },
  {
    title: "Order and port",
    body: "Choose the carrier, zip code, area code and quantity. Copy or export numbers as they arrive.",
  },
]

/**
 * The steps as steps: a staircase that climbs off the right edge of the window, the title standing
 * in the space over its low end. The last stair is the lit one. On phones the stairs stack.
 */
export function Steps() {
  return (
    <section className="story-stairs-section relative pt-20 lg:pt-6 2xl:pt-24">
      <Container className="lg:absolute lg:inset-x-0 lg:top-20">
        <VStack gap={5} hAlign="start" className="mb-16 lg:mb-0 lg:max-w-[62%]">
          <SectionTitle className="story-stairs-title">Three steps to order</SectionTitle>
          <Text as="p" color="secondary" className="max-w-xs text-lg leading-relaxed lg:max-w-[23vw] xl:max-w-xs xl:text-xl">
            Get approved once, then order whenever you need numbers.
          </Text>
          <MoreLink href="/how-it-works">The full process</MoreLink>
        </VStack>
      </Container>
      <ol className="story-stairs md:pt-20 lg:pt-0">
        {steps.map((step, i) => (
          <li
            key={step.title}
            style={{ "--stair": i } as CSSProperties}
            className={cn("story-stair", i === steps.length - 1 && "surface-bright")}
          >
            <span aria-hidden className="figure story-stair-n">
              {i + 1}
            </span>
            <VStack gap={3} className="mt-8 md:mt-auto md:pt-10">
              <Heading level={3} className="heading-section story-stair-title">
                {step.title}
              </Heading>
              <Text as="p" className="max-w-sm text-lg leading-relaxed">
                {step.body}
              </Text>
            </VStack>
          </li>
        ))}
      </ol>
    </section>
  )
}
