"use client"

import { useEffect } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Wordmark } from "@/components/patterns/wordmark"
import { LostStage } from "@/components/site/forms/lost-stage"
import { SiteTheme } from "@/components/site/site-theme"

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
 * A failure's words: the title, a plain sentence with the reference to quote, and the ways out.
 * They stand on the sea of area codes beside a key whose light is out.
 */
export function FailureStage({
  title,
  lead,
  error,
  children,
}: {
  title: string
  lead: string
  error: unknown
  children: React.ReactNode
}) {
  useLogError(error)
  const reference = errorReference(error)
  return (
    <LostStage kind="failed">
      <VStack gap={6} hAlign="start" className="motion-rise">
        <Heading level={1} className="info-giant info-giant-lost pb-2">
          {title}
        </Heading>
        <Text as="p" color="secondary" className="max-w-measure-lead text-lg leading-relaxed md:text-xl">
          {lead}
        </Text>
        {reference && (
          <Text as="p" type="supporting">
            Reference <Text className="num">{reference}</Text>
          </Text>
        )}
        <HStack gap={3} wrap="wrap">
          {children}
        </HStack>
      </VStack>
    </LostStage>
  )
}

/**
 * A full-page failure outside the website frame (sign in, the portals, or the root itself):
 * the wordmark over the same stage, "Try again" and a way home.
 */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <SiteTheme>
      <VStack minHeight="100dvh">
        <HStack as="header" vAlign="center" className="relative z-10 h-19 px-5 sm:px-8">
          <Link href="/" label="PortFlow USA home" color="inherit">
            <Wordmark />
          </Link>
        </HStack>
        <main id="main" className="flex-1">
          <FailureStage
            error={error}
            title="Something went wrong"
            lead="This page did not load. Try again; if it keeps happening, contact us and we'll look into it."
          >
            <Button variant="primary" size="lg" label="Try again" onClick={() => retry()} />
            <Button variant="secondary" size="lg" href="/" label="Go to the home page" />
          </FailureStage>
        </main>
      </VStack>
    </SiteTheme>
  )
}
