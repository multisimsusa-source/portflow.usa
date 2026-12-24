"use client"

import { Button } from "@astryxdesign/core/Button"
import { Text } from "@astryxdesign/core/Text"

import { errorReference, useLogError } from "@/components/site/error-view"
import { PageIntro } from "@/components/site/page-intro"

/** A website page that failed to load keeps the header and footer, says so plainly and offers a retry. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useLogError(error)
  const reference = errorReference(error)
  return (
    <PageIntro
      className="border-b-0"
      title="This page did not load"
      lead={
        <>
          Something went wrong on our side. Try again, or message us and we&apos;ll help.
          {reference && (
            <Text as="span" type="supporting" className="mt-3 block">
              Reference <Text className="num">{reference}</Text>
            </Text>
          )}
        </>
      }
    >
      <Button variant="primary" size="lg" label="Try again" onClick={() => retry()} />
      <Button variant="secondary" size="lg" href="/contact" label="Contact us" />
    </PageIntro>
  )
}
