"use client"

import { useEffect } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"

/** The server's reference for a failure, so a dealer can quote it when they contact us. */
export function errorReference(error: unknown) {
  return error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null
}

/** Log once per failure; the server already has the details under the same reference. */
export function useLogError(error: unknown) {
  useEffect(() => {
    console.error(error)
  }, [error])
}

/**
 * A full-page failure outside the website frame (sign in, the portals, or the root itself):
 * the wordmark, a plain sentence, "Try again" and a way home, and the reference to quote.
 */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useLogError(error)
  const reference = errorReference(error)
  return (
    <VStack minHeight="100dvh" className="px-5 sm:px-8">
      <HStack as="header" vAlign="center" className="h-16 sm:h-20">
        <Link href="/" label="Portflow USA home" color="inherit">
          <Wordmark />
        </Link>
      </HStack>
      <main id="main" className="flex flex-1 items-center justify-center pb-20">
        <VStack gap={6} hAlign="start" maxWidth="32rem" className="motion-rise">
          <Heading level={1} className="heading-section">
            Something went wrong
          </Heading>
          <Text as="p" color="secondary" className="text-lg leading-relaxed">
            This page did not load. Try again; if it keeps happening, contact us and we&apos;ll look into it.
          </Text>
          <HStack gap={3} wrap="wrap">
            <Button variant="primary" size="lg" label="Try again" onClick={() => retry()} />
            <Button variant="secondary" size="lg" href="/" label="Go to the home page" />
          </HStack>
          {reference && (
            <Text as="p" type="supporting">
              Reference <Text className="num">{reference}</Text>
            </Text>
          )}
        </VStack>
      </main>
    </VStack>
  )
}
