"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { AlertDialog } from "@astryxdesign/core/AlertDialog"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"
import { Text } from "@astryxdesign/core/Text"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { LineStatusTag } from "@/components/patterns/status-tag"
import { refundLines } from "@/lib/actions/refunds"
import { thrownMessage } from "@/lib/errors"
import { calendarDate, money, orderRef, phone, plural } from "@/lib/format"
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
export function RefundLines({
  orderId,
  number,
  lines,
  unitCents,
}: {
  orderId: string
  /** The order number, named in the confirmation ("Refund 2 lines of PF-1004 for $26.00?"). */
  number: number
  lines: AdminLine[]
  unitCents: number
}) {
  const router = useRouter()
  const notify = useNotify()
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string>()
  const [reasonError, setReasonError] = useState<string>()
  const [confirming, setConfirming] = useState(false)
  const [pending, start] = useTransition()
  useLoadSignal(pending)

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
    setError(undefined)
    if (!picked.length) return
    if (!reason.trim())
      return setReasonError(
        "Write a short reason. The dealer sees it next to each refunded line."
      )
    setConfirming(true)
  }

  const run = () =>
    start(async () => {
      // Each line goes with the status it had when picked. If any changed since (a waiting line
      // filled meanwhile), nothing is refunded: a just-filled line is never refunded as a complaint.
      let result: { error?: string; done?: string }
      try {
        result = await refundLines(
          orderId,
          {
            waitingIds: picked.filter((l) => l.status === "waiting").map((l) => l.id),
            deliveredIds: picked.filter((l) => l.status === "delivered").map((l) => l.id),
          },
          reason
        )
      } catch (e) {
        result = { error: thrownMessage(e) }
      }
      setConfirming(false)
      if (result.error) return setError(result.error)
      notify.success(result.done)
      setSelected(new Set())
      setReason("")
      router.refresh()
    })

  return (
    <section aria-labelledby="lines-heading">
      {/* The table sits close under its heading; the refund form is a separate step, a section gap below. */}
      <VStack gap={8}>
        <VStack gap={4}>
          <HStack justify="between" align="end" gap={3} wrap="wrap">
            <Heading level={2} id="lines-heading" className="ops-title">
              Lines
            </Heading>
            {waiting.length > 0 && (
              <Button
                variant="secondary"
                label={`Select all waiting (${waiting.length})`}
                onClick={() => setSelected(new Set(waiting.map((l) => l.id)))}
              />
            )}
          </HStack>

          <Card padding={0} className="ops-lines">
            <Table density="compact">
              <TableHeader>
                <TableRow isHeaderRow>
                  <TableHeaderCell className="w-10 pl-4">
                    <VisuallyHidden>Select</VisuallyHidden>
                  </TableHeaderCell>
                  <TableHeaderCell>Line</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Phone number</TableHeaderCell>
                  <TableHeaderCell className="hidden md:table-cell">
                    Account number
                  </TableHeaderCell>
                  <TableHeaderCell className="hidden md:table-cell">
                    PIN
                  </TableHeaderCell>
                  <TableHeaderCell className="hidden pr-4 lg:table-cell">
                    Valid until or reason
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((l) => (
                  <TableRow
                    key={l.id}
                    data-state={l.status}
                    data-picked={selected.has(l.id) ? "" : undefined}
                  >
                    <TableCell className="pl-4">
                      {l.status !== "refunded" && (
                        <CheckboxInput
                          label={`Select line ${l.position}`}
                          isLabelHidden
                          value={selected.has(l.id)}
                          onChange={(on) => toggle(l.id, on)}
                        />
                      )}
                    </TableCell>
                    <TableCell className="num text-muted-foreground">
                      {l.position}
                    </TableCell>
                    <TableCell>
                      <LineStatusTag status={l.status} />
                    </TableCell>
                    {/* On narrow screens the columns that don't fit stack under the number,
                        so nothing about a line is hidden. */}
                    <TableCell>
                      <VStack gap={0.5}>
                        <Text type="inherit" weight="bold" className="num ops-phone whitespace-nowrap">
                          {l.phone ? phone(l.phone) : ""}
                        </Text>
                        {l.account_number && (
                          <Text type="supporting" className="md:hidden">
                            Account <Text type="inherit" className="num">{l.account_number}</Text>, PIN{" "}
                            <Text type="inherit" className="num">{l.pin}</Text>
                          </Text>
                        )}
                        {(l.status === "refunded" ? l.refund_reason : l.valid_until) && (
                          <Text type="supporting" className="lg:hidden">
                            {l.status === "refunded" ? l.refund_reason : `Valid until ${calendarDate(l.valid_until!)}`}
                          </Text>
                        )}
                      </VStack>
                    </TableCell>
                    <TableCell className="num hidden md:table-cell">
                      {l.account_number}
                    </TableCell>
                    <TableCell className="num hidden md:table-cell">
                      {l.pin}
                    </TableCell>
                    <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                      {l.status === "refunded" ? (
                        l.refund_reason
                      ) : l.valid_until ? (
                        <Text type="inherit">{calendarDate(l.valid_until)}</Text>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </VStack>

        {refundable.length > 0 && (
          <VStack className="ops-refund" data-picked={picked.length ? "" : undefined}>
            <Card>
              <VStack gap={4}>
                <Heading level={3}>Refund to the dealer&apos;s wallet</Heading>
                {error && <FormAlert isFocusOnMount>{error}</FormAlert>}
                <VStack gap={4} className="sm:flex-row sm:items-end">
                  <VStack width="100%" className="sm:max-w-md">
                    <TextInput
                      label="Reason"
                      description="The dealer sees this next to each refunded line."
                      value={reason}
                      onChange={(v) => {
                        setReason(v.slice(0, 200))
                        setReasonError(undefined)
                      }}
                      status={
                        reasonError
                          ? { type: "error", message: reasonError }
                          : undefined
                      }
                      autoComplete="off"
                    />
                  </VStack>
                  <HStack>
                    <Button
                      variant="destructive"
                      onClick={ask}
                      isDisabled={pending || picked.length === 0}
                      tooltip={
                        picked.length === 0
                          ? "Tick the lines to refund first"
                          : undefined
                      }
                      label={
                        picked.length
                          ? `Refund ${plural(picked.length, "line")} (${money(picked.length * unitCents)})`
                          : "Refund selected lines"
                      }
                    />
                  </HStack>
                </VStack>
              </VStack>
            </Card>
          </VStack>
        )}

        <AlertDialog
          isOpen={confirming}
          onOpenChange={(open) => !pending && setConfirming(open)}
          title={`Refund ${plural(picked.length, "line")} of ${orderRef(number)} for ${money(picked.length * unitCents)}?`}
          description={`The amount goes back to the dealer's wallet and they see your reason beside each line. This can't be undone.${
            pickedDelivered > 0
              ? ` ${plural(pickedDelivered, "delivered line")} will be marked refunded and stop counting as delivered.`
              : ""
          }`}
          actionLabel="Refund"
          actionVariant="destructive"
          isActionLoading={pending}
          onAction={run}
        />
      </VStack>
    </section>
  )
}
