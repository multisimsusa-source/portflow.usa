"use client"

import { Button } from "@astryxdesign/core/Button"

import { FailureStage } from "@/components/site/error-view"

/** A website page that failed to load keeps the header and footer, says so plainly and offers a retry. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <FailureStage
      error={error}
      title="This page did not load"
      lead="Something went wrong on our side. Try again, or message us and we'll help."
    >
      <Button variant="primary" size="lg" label="Try again" onClick={() => retry()} />
      <Button variant="secondary" size="lg" href="/contact" label="Contact us" />
    </FailureStage>
  )
}
