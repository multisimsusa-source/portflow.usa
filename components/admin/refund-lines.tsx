"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { FormAlert } from "@/components/patterns/form-alert"
import { LineStatusTag } from "@/components/patterns/status-tag"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { refundLines } from "@/lib/actions/refunds"
import { calendarDate, money, phone, plural } from "@/lib/format"
import type { Database } from "@/lib/database.types"

export type AdminLine = {
  id: number
  position: number
  status: Database["public"]["Enums"]["line_status"]
  phone: string | null
  account_number: string | null
  pin: string | null
  valid_until: string | null
  refund_reason: string | null
}

/** Every line of an order for the owner, with refunds: waiting lines, or delivered ones after a complaint. */
export function RefundLines({ orderId, lines, unitCents }: { orderId: string; lines: AdminLine[]; unitCents: number }) {
  const router = useRouter()
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string>()
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()

  const refundable = lines.filter((l) => l.status !== "refunded")
  const waiting = lines.filter((l) => l.status === "waiting")
  const picked = refundable.filter((l) => selected.has(l.id))
  const pickedDelivered = picked.filter((l) => l.status === "delivered").length

  const toggle = (id: number, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })

  const ask = () => {
    if (!picked.length) return setError("Tick the lines to refund.")
    if (!reason.trim()) return setError("Write a short reason. The dealer sees it next to each refunded line.")
    setError(undefined)
    setConfirming(true)
  }

  const run = () =>
    start(async () => {
      const result = await refundLines(
        orderId,
        picked.map((l) => l.id),
        reason
      )
      setConfirming(false)
      if (result.error) return setError(result.error)
      toast.add({ title: result.done, type: "success" })
      setSelected(new Set())
      setReason("")
      router.refresh()
    })

  return (
    <section aria-labelledby="lines-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="lines-heading" className="type-title text-lg">
          Lines
        </h2>
        {waiting.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => setSelected(new Set(waiting.map((l) => l.id)))}>
            Select all waiting ({waiting.length})
          </Button>
        )}
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 pl-4">
                <span className="sr-only">Select</span>
              </TableHead>
              <TableHead>Line</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Phone number</TableHead>
              <TableHead className="hidden md:table-cell">Account number</TableHead>
              <TableHead className="hidden md:table-cell">PIN</TableHead>
              <TableHead className="hidden pr-4 lg:table-cell">Valid until or reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((l) => (
              <TableRow key={l.id} data-state={selected.has(l.id) ? "selected" : undefined}>
                <TableCell className="pl-4">
                  {l.status !== "refunded" && (
                    <Checkbox
                      checked={selected.has(l.id)}
                      onCheckedChange={(on) => toggle(l.id, on)}
                      aria-label={`Select line ${l.position}`}
                    />
                  )}
                </TableCell>
                <TableCell className="num text-muted-foreground">{l.position}</TableCell>
                <TableCell>
                  <LineStatusTag status={l.status} />
                </TableCell>
                <TableCell className="num font-medium">{l.phone ? phone(l.phone) : ""}</TableCell>
                <TableCell className="num hidden md:table-cell">{l.account_number}</TableCell>
                <TableCell className="num hidden md:table-cell">{l.pin}</TableCell>
                <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                  {l.status === "refunded" ? l.refund_reason : l.valid_until ? <span className="num">{calendarDate(l.valid_until)}</span> : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {refundable.length > 0 && (
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-5">
          <h3 className="font-semibold">Refund to the dealer&apos;s wallet</h3>
          {error && <FormAlert>{error}</FormAlert>}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Field className="sm:max-w-md">
              <FieldLabel htmlFor="refund-reason">Reason</FieldLabel>
              <Input id="refund-reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={200} autoComplete="off" />
              <FieldDescription>The dealer sees this next to each refunded line.</FieldDescription>
            </Field>
            <Button variant="destructive" className="sm:mt-6.5" onClick={ask} disabled={pending}>
              {picked.length ? `Refund ${plural(picked.length, "line")} (${money(picked.length * unitCents)})` : "Refund selected lines"}
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Refund {plural(picked.length, "line")} for {money(picked.length * unitCents)}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              The money goes straight back to the dealer&apos;s wallet. This cannot be undone.
              {pickedDelivered > 0 && ` ${plural(pickedDelivered, "delivered line")} will be marked refunded and stop counting as delivered.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={(e) => {
                e.preventDefault()
                run()
              }}
            >
              {pending && <Spinner data-icon="inline-start" />}
              Refund
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
