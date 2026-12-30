"use client"

import { useEffect, useRef } from "react"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * What a website form turns into once it is sent: the lit panel, uncovered from its foot, with a
 * tick drawn across it as large as the panel. Focus moves to the heading so keyboard and
 * screen reader users land on the confirmation, not on the top of an empty page.
 */
export function FormSuccess({ title, lead, children }: { title: string; lead: string; children?: React.ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    heading.current?.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" })
  }, [])
  return (
    <section className="info-sent surface-bright">
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.4} className="info-sent-tick">
        <path d="M3.5 13.2 L9.4 19 L21 5.6" pathLength={1} />
      </svg>
      <VStack gap={6} hAlign="start" justify="end" className="min-h-120 p-6 md:p-12" role="status">
        <VStack gap={5}>
          <Heading level={2} ref={heading} tabIndex={-1} className="info-sent-title outline-none">
            {title}
          </Heading>
          <Text as="p" className="max-w-measure-lead text-xl leading-relaxed">
            {lead}
          </Text>
        </VStack>
        {children}
      </VStack>
    </section>
  )
}
