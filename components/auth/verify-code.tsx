"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { CopyButton } from "@/components/patterns/copy-button"
import { FormAlert } from "@/components/patterns/form-alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { getBrowserClient } from "@/lib/supabase/browser"

type Setup = { kind: "enrol"; factorId: string; qr: string; secret: string } | { kind: "challenge"; factorId: string }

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
      if (error) return setError("Could not load your sign-in settings. Refresh the page to try again.")
      const verified = data.totp[0]
      if (verified) return setSetup({ kind: "challenge", factorId: verified.id })

      // An unfinished setup from an earlier visit would block a new one.
      for (const f of data.all.filter((f) => f.factor_type === "totp" && f.status === "unverified")) {
        await supabase.auth.mfa.unenroll({ factorId: f.id })
      }
      const enrolled = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Portflow owner" })
      if (cancelled) return
      if (enrolled.error) return setError("Could not start the setup. Refresh the page to try again.")
      setSetup({ kind: "enrol", factorId: enrolled.data.id, qr: enrolled.data.totp.qr_code, secret: enrolled.data.totp.secret })
    })()
    return () => {
      cancelled = true
    }
  }, [])

  function submit(value: string) {
    if (!setup || value.length !== 6 || pending) return
    setError(null)
    startTransition(async () => {
      const { error } = await getBrowserClient().auth.mfa.challengeAndVerify({ factorId: setup.factorId, code: value })
      if (error) {
        setCode("")
        setError("That code did not match. Codes change every 30 seconds: use the one showing now.")
        return
      }
      router.replace("/admin")
      router.refresh()
    })
  }

  if (!setup) {
    return error ? <FormAlert>{error}</FormAlert> : <Skeleton className="h-48 w-full" />
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(e) => {
        e.preventDefault()
        submit(code)
      }}
    >
      {setup.kind === "enrol" && (
        <ol className="flex flex-col gap-4 text-sm">
          <li className="flex flex-col gap-3">
            <span>
              <span className="font-medium">1.</span> Scan this code with an authenticator app such as Google Authenticator,
              1Password or Authy.
            </span>
            {/* design-check-ignore: QR codes need a white quiet zone to scan in dark mode */}
            <span className="size-44 self-start rounded-md border bg-white p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={setup.qr} alt="QR code for your authenticator app" className="size-full" />
            </span>
            <span className="flex flex-wrap items-center gap-2 text-muted-foreground">
              Cannot scan? Enter this key:
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs break-all text-foreground">{setup.secret}</code>
              <CopyButton text={setup.secret} label="Copy key" />
            </span>
          </li>
          <li>
            <span className="font-medium">2.</span> Type the 6-digit code the app shows.
          </li>
        </ol>
      )}

      {error && <FormAlert>{error}</FormAlert>}

      <Field>
        <FieldLabel htmlFor="code">Code from your authenticator app</FieldLabel>
        <InputOTP
          id="code"
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={code}
          onChange={setCode}
          onComplete={submit}
          autoFocus
          autoComplete="one-time-code"
          disabled={pending}
        >
          <InputOTPGroup>
            {Array.from({ length: 6 }, (_, i) => (
              <InputOTPSlot key={i} index={i} />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {setup.kind === "challenge" && <FieldDescription>Lost your phone? Your developer can reset two-step sign-in for you.</FieldDescription>}
      </Field>

      <Button type="submit" size="lg" disabled={pending || code.length !== 6}>
        {pending && <Spinner data-icon="inline-start" />}
        {pending ? "Checking" : setup.kind === "enrol" ? "Turn on and continue" : "Continue"}
      </Button>
    </form>
  )
}
