"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"
import { SmartphoneIcon } from "lucide-react"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { CodeForm, EnrolSteps, forgetEnrolment, startEnrolment, type Enrolment } from "@/components/auth/verify-code"
import { ActionButton } from "@/components/patterns/action-button"
import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { removeAuthenticator } from "@/lib/actions/mfa"

export type Authenticator = { id: string; addedAt: string }

const added = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" })

/**
 * The owner's authenticator apps: each one listed with when it was added, a second phone added
 * with the same steps as the first, and any but the last removable.
 */
export function Authenticators({ factors }: { factors: Authenticator[] }) {
  const router = useRouter()
  const notify = useNotify()
  const [setup, setSetup] = useState<Enrolment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [starting, start] = useTransition()
  useLoadSignal(starting)
  const only = factors.length <= 1

  const add = () =>
    start(async () => {
      setError(null)
      try {
        setSetup(await startEnrolment())
      } catch {
        setError("Could not start the setup. Check your connection and try again.")
      }
    })

  return (
    <VStack gap={4}>
      <VStack as="ul" gap={0} className="gap-3">
        {factors.map((f, i) => (
          <HStack as="li" key={f.id} gap={3} vAlign="center" hAlign="between" className="setup-app">
            <HStack gap={3} vAlign="center" className="min-w-0">
              <HStack as="span" align="center" justify="center" className="setup-app-phone">
                <Icon icon={SmartphoneIcon} color="inherit" />
              </HStack>
              <VStack gap={0} className="min-w-0">
                <Text weight="semibold">Authenticator app {factors.length > 1 ? i + 1 : ""}</Text>
                <Text type="supporting">Added {added.format(new Date(f.addedAt))}</Text>
              </VStack>
            </HStack>
            {/* Keeps its full label when the row is narrow. */}
            <HStack className="shrink-0">
              <ActionButton
                label="Remove"
                variant="ghost"
                size="sm"
                isDisabled={only}
                disabledReason="Keep at least one authenticator app, or you could not sign in"
                action={() => removeAuthenticator(f.id)}
                confirm={{
                  title: "Remove this authenticator app?",
                  description:
                    "Its codes stop working for the owner account at once. Your other authenticator app keeps working.",
                  action: "Remove app",
                  destructive: true,
                }}
              />
            </HStack>
          </HStack>
        ))}
      </VStack>

      {setup ? (
        <Card>
          <VStack gap={6}>
            <EnrolSteps setup={setup} />
            <CodeForm
              factorId={setup.factorId}
              actionLabel="Add this app"
              isQuiet
              onVerified={() => {
                forgetEnrolment()
                setSetup(null)
                notify.success("Authenticator app added. Codes from either app now work.")
                router.refresh()
              }}
            />
            <HStack>
              <Button variant="ghost" label="Cancel" onClick={() => setSetup(null)} />
            </HStack>
          </VStack>
        </Card>
      ) : (
        <VStack gap={3} hAlign="start">
          {error && <FormAlert>{error}</FormAlert>}
          <Button variant="secondary" label="Add another authenticator app" isLoading={starting} onClick={add} />
        </VStack>
      )}
    </VStack>
  )
}
