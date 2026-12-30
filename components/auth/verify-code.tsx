"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@astryxdesign/core/Button"
import { Code } from "@astryxdesign/core/Code"
import { Icon } from "@astryxdesign/core/Icon"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { HStack } from "@astryxdesign/core/HStack"
import { ExternalLinkIcon } from "lucide-react"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { CopyButton } from "@/components/patterns/copy-button"
import { FormAlert } from "@/components/patterns/form-alert"
import { verifyTotp } from "@/lib/actions/mfa"
import { thrownMessage } from "@/lib/errors"
import { getBrowserClient } from "@/lib/supabase/browser"

export type Enrolment = { factorId: string; qr: string; secret: string; uri: string }

/** The unfinished setup, per tab, so a reload shows the same key instead of a new one. */
const SETUP_KEY = "pf-mfa-setup"
/** Unfinished setups older than this are left from an earlier visit, not another open tab. */
const STALE_MS = 60 * 60 * 1000

function savedSetup(): Enrolment | null {
  try {
    const raw = sessionStorage.getItem(SETUP_KEY)
    return raw ? (JSON.parse(raw) as Enrolment) : null
  } catch {
    return null
  }
}

/**
 * Starts (or picks up) an authenticator setup. A setup kept in this tab is shown again when
 * Supabase still has it. Another tab's recent setup is left alone, so opening a second tab
 * never kills the key scanned in the first; only setups older than an hour are cleared.
 */
export async function startEnrolment(): Promise<Enrolment> {
  const supabase = getBrowserClient()
  const { data, error } = await supabase.auth.mfa.listFactors()
  if (error) throw error
  const unverified = data.all.filter((f) => f.factor_type === "totp" && f.status === "unverified")
  const saved = savedSetup()
  if (saved && unverified.some((f) => f.id === saved.factorId)) return saved

  for (const f of unverified)
    if (Date.now() - Date.parse(f.created_at) > STALE_MS) await supabase.auth.mfa.unenroll({ factorId: f.id })
  const enrolled = await supabase.auth.mfa.enroll({
    factorType: "totp",
    issuer: "PortFlow USA",
    // Supabase wants a different name per factor; the app entry reads "PortFlow USA" (the issuer).
    friendlyName: `PortFlow USA ${new Date().toISOString()}`,
  })
  if (enrolled.error) throw enrolled.error
  const setup = {
    factorId: enrolled.data.id,
    qr: enrolled.data.totp.qr_code,
    secret: enrolled.data.totp.secret,
    uri: enrolled.data.totp.uri,
  }
  try {
    sessionStorage.setItem(SETUP_KEY, JSON.stringify(setup))
  } catch {
    // Private mode without storage: a reload makes a new key, as before.
  }
  return setup
}

export function forgetEnrolment() {
  try {
    sessionStorage.removeItem(SETUP_KEY)
  } catch {}
}

/** Scan, or open the app on this phone, or type the key: the three ways in. */
export function EnrolSteps({ setup }: { setup: Enrolment }) {
  const grouped = setup.secret.match(/.{1,4}/g)?.join(" ") ?? setup.secret
  return (
    <VStack as="ol" gap={4}>
      <li>
        <VStack gap={3} hAlign="start">
          <Text as="p" className="text-sm">
            <Text weight="semibold">1.</Text> Scan this code with an authenticator app such as Google Authenticator,
            1Password or Authy.
          </Text>
          {/* design-check-ignore: QR codes need a white quiet zone to scan in dark mode */}
          <span className="size-44 rounded-md border bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qr} alt="QR code for your authenticator app" className="size-full" />
          </span>
          <Button
            href={setup.uri}
            variant="secondary"
            label="Open in authenticator app"
            icon={<Icon icon={ExternalLinkIcon} />}
          />
          <VStack gap={2} hAlign="start">
            <Text as="p" type="supporting">
              On this phone, or can&apos;t scan? Open the app with the button, or enter this key:
            </Text>
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Code className="num whitespace-nowrap" aria-label={`Key: ${setup.secret.split("").join(" ")}`}>
                {grouped}
              </Code>
              <CopyButton text={setup.secret} label="Copy key" />
            </HStack>
            <Text as="p" type="supporting">
              Save this key somewhere safe, such as a password manager. If you lose your phone, contact your developer to
              reset two-step sign-in.
            </Text>
          </VStack>
        </VStack>
      </li>
      <li>
        <Text as="p" className="text-sm">
          <Text weight="semibold">2.</Text> Type the 6-digit code the app shows.
        </Text>
      </li>
    </VStack>
  )
}

/**
 * Six digits, Roboto Mono, submitted when the sixth lands. Astryx has no one-time-code input.
 * A refused code is the field's own error (aria-invalid, described by the message) and the
 * field keeps focus so the next code can be typed at once.
 */
export function CodeForm({
  factorId,
  hint,
  actionLabel,
  isQuiet = false,
  onVerified,
}: {
  /** The setup being finished; null accepts a code from any verified app. */
  factorId: string | null
  hint?: string
  actionLabel: string
  /** Secondary style, for pages whose one emerald action is elsewhere (Settings). */
  isQuiet?: boolean
  onVerified: () => void
}) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  useLoadSignal(pending)

  function submit(value: string) {
    if (pending) return
    if (value.length !== 6) return setError("Enter all 6 digits.")
    setError(null)
    start(async () => {
      let result: { ok?: true; error?: string }
      try {
        result = await verifyTotp(factorId, value)
      } catch (e) {
        result = { error: thrownMessage(e) }
      }
      if (result.ok) return onVerified()
      setCode("")
      setError(result.error ?? "That code did not match. Use the one showing now.")
    })
  }

  return (
    <form
      noValidate
      className={isQuiet ? undefined : "info-form"}
      onSubmit={(e) => {
        e.preventDefault()
        submit(code)
      }}
    >
      <VStack gap={6}>
        <TextInput
          label="Code from your authenticator app"
          placeholder=" "
          description={hint}
          value={code}
          onChange={(value) => {
            const digits = value.replace(/\D/g, "").slice(0, 6)
            setCode(digits)
            if (error && digits.length) setError(null)
            if (digits.length === 6) submit(digits)
          }}
          status={error ? { type: "error", message: error } : undefined}
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="done"
          hasAutoFocus
          isReadOnly={pending}
          containerClassName={isQuiet ? "num-field [&_input]:text-lg [&_input]:font-semibold [&_input]:tracking-[0.3em]" : "num-field info-code"}
        />
        <Button
          type="submit"
          variant={isQuiet ? "secondary" : "primary"}
          size="lg"
          width="100%"
          isLoading={pending}
          label={pending ? "Checking" : actionLabel}
        />
      </VStack>
    </form>
  )
}

/**
 * The owner's second step. First time: set up an authenticator app and confirm a code. After
 * that: type the current code from any of the owner's apps. Either way the session becomes aal2
 * and the owner goes on to `next`.
 */
export function VerifyCode({ next = "/admin" }: { next?: string }) {
  const router = useRouter()
  const [mode, setMode] = useState<{ kind: "challenge" } | { kind: "enrol"; setup: Enrolment } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const done = () => {
    forgetEnrolment()
    router.replace(next)
    router.refresh()
  }

  useEffect(() => {
    const supabase = getBrowserClient()
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase.auth.mfa.listFactors()
      if (cancelled) return
      if (error) return setError("Could not load your sign-in settings. Refresh the page to try again.")
      if (data.totp.length) return setMode({ kind: "challenge" })
      const setup = await startEnrolment()
      if (!cancelled) setMode({ kind: "enrol", setup })
    })().catch(() => {
      if (!cancelled) setError("Could not start the setup. Check your connection, then refresh the page.")
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Verified in another tab: this one follows when it is looked at again.
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible") return
      const { data } = await getBrowserClient().auth.mfa.getAuthenticatorAssuranceLevel()
      if (data?.currentLevel === "aal2") done()
    }
    document.addEventListener("visibilitychange", check)
    window.addEventListener("focus", check)
    return () => {
      document.removeEventListener("visibilitychange", check)
      window.removeEventListener("focus", check)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!mode) return error ? <FormAlert>{error}</FormAlert> : <Skeleton height="12rem" />

  return (
    <VStack gap={6}>
      {mode.kind === "enrol" && <EnrolSteps setup={mode.setup} />}
      <CodeForm
        factorId={mode.kind === "enrol" ? mode.setup.factorId : null}
        hint={mode.kind === "challenge" ? "Lost your phone? Your developer can reset two-step sign-in for you." : undefined}
        actionLabel={mode.kind === "enrol" ? "Turn on and continue" : "Continue"}
        onVerified={done}
      />
    </VStack>
  )
}
