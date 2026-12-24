"use client"

import { useEffect, useRef } from "react"
import { CheckIcon } from "lucide-react"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

/**
 * What a website form turns into once it is sent: a round emerald tick, the heading and one
 * line, rising in on Astryx's entrance tokens. Focus moves to the heading so keyboard and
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
    <Card padding={0} className="motion-enter">
      <VStack gap={6} hAlign="start" className="p-6 md:p-10" role="status">
        <HStack as="span" justify="center" align="center" className="size-10 rounded-full bg-primary text-primary-foreground">
          <Icon icon={CheckIcon} size="sm" />
        </HStack>
        <VStack gap={3}>
          <Heading level={2} ref={heading} tabIndex={-1} className="heading-block outline-none">
            {title}
          </Heading>
          <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed">
            {lead}
          </Text>
        </VStack>
        {children}
      </VStack>
    </Card>
  )
}
