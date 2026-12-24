"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Code } from "@astryxdesign/core/Code"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"

import { CopyButton } from "@/components/patterns/copy-button"
import { FormAlert } from "@/components/patterns/form-alert"
import { getBrowserClient } from "@/lib/supabase/browser"

type Setup =
  | { kind: "enrol"; factorId: string; qr: string; secret: string }
  | { kind: "challenge"; factorId: string }

/** Why a code was refused, in words the owner can act on. */
function codeError(error: { status?: number; code?: string }) {
  if (error.status === 429 || error.code === "over_request_rate_limit")
    return "Too many tries. Wait a minute, then type the code showing now."
  if (error.status === 0 || (error.status ?? 0) >= 500)
    return "We could not check the code. Check your connection and try again."
  if (error.code === "mfa_challenge_expired")
    return "That code took too long to arrive. Type the one showing now."
  return "That code did not match. Codes change every 30 seconds: use the one showing now."
}

/**
 * The owner's second step. First time: scan a QR code into an authenticator app and confirm
 * a code. After that: type the current code. Either way the session becomes aal2.
 */
export function VerifyCode() {
  const router = useRouter()
  const [setup, setSetup] = useState<Setup | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    const supabase = getBrowserClient()
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase.auth.mfa.listFactors()
      if (cancelled) return
      if (error)
        return setError(
          "Could not load your sign-in settings. Refresh the page to try again."
        )
      const verified = data.totp[0]
      if (verified)
        return setSetup({ kind: "challenge", factorId: verified.id })

      // An unfinished setup from an earlier visit would block a new one.
      for (const f of data.all.filter(
        (f) => f.factor_type === "totp" && f.status === "unverified"
      )) {
        await supabase.auth.mfa.unenroll({ factorId: f.id })
      }
      const enrolled = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Portflow owner",
      })
      if (cancelled) return
      if (enrolled.error)
        return setError(
          "Could not start the setup. Refresh the page to try again."
        )
      setSetup({
        kind: "enrol",
        factorId: enrolled.data.id,
        qr: enrolled.data.totp.qr_code,
        secret: enrolled.data.totp.secret,
      })
    })().catch(() => {
      if (!cancelled) setError("Could not load your sign-in settings. Check your connection, then refresh the page.")
    })
    return () => {
      cancelled = true
    }
  }, [])

  function submit(value: string) {
    if (!setup || value.length !== 6 || pending) return
    setError(null)
    startTransition(async () => {
      let failure: { status?: number; code?: string } | null = null
      try {
        const { error } = await getBrowserClient().auth.mfa.challengeAndVerify({
          factorId: setup.factorId,
          code: value,
        })
        failure = error
      } catch {
        failure = { status: 0 }
      }
      if (failure) {
        setCode("")
        setError(codeError(failure))
        return
      }
      router.replace("/admin")
      router.refresh()
    })
  }

  if (!setup) {
    return error ? <FormAlert>{error}</FormAlert> : <Skeleton height="12rem" />
  }

  // Astryx has no one-time-code input: a single numeric field, Roboto Mono, six digits,
  // that submits itself when the sixth digit lands (as the old segmented input did).
  function change(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 6)
    setCode(digits)
    if (digits.length === 6) submit(digits)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit(code)
      }}
    >
      <VStack gap={6}>
        {setup.kind === "enrol" && (
          <VStack as="ol" gap={4}>
            <li>
              <VStack gap={3} hAlign="start">
                <Text as="p" className="text-sm">
                  <Text weight="semibold">1.</Text> Scan this code with an
                  authenticator app such as Google Authenticator, 1Password or
                  Authy.
                </Text>
                {/* design-check-ignore: QR codes need a white quiet zone to scan in dark mode */}
                <span className="size-44 rounded-md border bg-white p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={setup.qr}
                    alt="QR code for your authenticator app"
                    className="size-full"
                  />
                </span>
                <Text
                  as="p"
                  type="supporting"
                  className="flex flex-wrap items-center gap-2"
                >
                  Can&apos;t scan? Enter this key:
                  <Code className="break-all">{setup.secret}</Code>
                  <CopyButton text={setup.secret} label="Copy key" />
                </Text>
              </VStack>
            </li>
            <li>
              <Text as="p" className="text-sm">
                <Text weight="semibold">2.</Text> Type the 6-digit code the app
                shows.
              </Text>
            </li>
          </VStack>
        )}

        {/* The code box keeps focus so the next code can be typed at once; the alert is read out. */}
        {error && <FormAlert isFocusOnMount={false}>{error}</FormAlert>}

        <TextInput
          label="Code from your authenticator app"
          description={
            setup.kind === "challenge"
              ? "Lost your phone? Your developer can reset two-step sign-in for you."
              : undefined
          }
          value={code}
          onChange={change}
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="done"
          hasAutoFocus
          isReadOnly={pending}
          containerClassName="num-field [&_input]:text-lg [&_input]:font-semibold [&_input]:tracking-[0.3em]"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          width="100%"
          isLoading={pending}
          isDisabled={code.length !== 6}
          label={
            pending
              ? "Checking"
              : setup.kind === "enrol"
                ? "Turn on and continue"
                : "Continue"
          }
        />
      </VStack>
    </form>
  )
}
