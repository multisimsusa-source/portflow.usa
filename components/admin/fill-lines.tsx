"use client"

import { useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { FileInput } from "@astryxdesign/core/FileInput"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Kbd } from "@astryxdesign/core/Kbd"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { TextArea } from "@astryxdesign/core/TextArea"
import { VStack } from "@astryxdesign/core/VStack"

import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { fillOrder } from "@/lib/actions/queue"
import { thrownMessage } from "@/lib/errors"
import { plural } from "@/lib/format"
import { parsePaste, rowsToPaste } from "@/lib/lines"

/** Rows listed under the paste before the rest is summarised, so a bad file stays readable. */
const SHOWN_PROBLEMS = 50
/** Waiting lines drawn as cells; past this a cell is a speck, so the figure stands alone. */
const MAX_CELLS = 80

async function readUpload(file: File): Promise<string> {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import("read-excel-file/browser")
    return rowsToPaste(await readSheet(file))
  }
  return file.text()
}

/**
 * Paste or upload numbers for one order. Every row is checked in the browser as it is typed:
 * 10-digit US phone, account number, PIN digits and this carrier's PIN length, repeats, and
 * no more lines than are waiting. Nothing can be saved until every row is right. Saving any
 * number up to what is waiting is fine; the rest stays in the queue.
 */
export function FillLines({ number, waiting, pinMin, pinMax }: { number: number; waiting: number; pinMin: number; pinMax: number }) {
  const router = useRouter()
  const notify = useNotify()
  const [text, setText] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string>()
  const [reading, setReading] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, start] = useTransition()
  useLoadSignal(pending)
  const box = useRef<HTMLElement>(null)

  // The paste box takes focus on arrival without scrolling the order's number, status and
  // counts out of view. Not on touch screens: that would also open the keyboard over them.
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return
    box.current?.querySelector("textarea")?.focus({ preventScroll: true })
  }, [])

  const parsed = useMemo(() => parsePaste(text, { pinMin, pinMax, waiting }), [text, pinMin, pinMax, waiting])
  const ready = parsed.lines.length
  const blocked = parsed.problems.length > 0 || parsed.overBy > 0
  // One cell per waiting line; anything pasted past that, or needing a fix, adds or takes a red one.
  const pasted = ready + parsed.problems.length
  const cells = Math.max(waiting, Math.min(pasted, MAX_CELLS))
  const pinRule = pinMin === pinMax ? `${pinMin} digits` : `${pinMin} to ${pinMax} digits`

  const upload = async (picked: File | File[] | null) => {
    const one = Array.isArray(picked) ? (picked[0] ?? null) : picked
    setFile(one)
    setFileError(undefined)
    if (!one) return
    setReading(true)
    try {
      setText(await readUpload(one))
    } catch {
      setFileError("This file could not be read. Save it as .xlsx or .csv and try again.")
    } finally {
      setReading(false)
    }
  }

  const canSave = ready > 0 && !blocked && !pending && !reading
  const save = () =>
    start(async () => {
      setError(undefined)
      let result: { error?: string; done?: string }
      try {
        result = await fillOrder(number, parsed.lines)
      } catch (e) {
        result = { error: thrownMessage(e) }
      }
      if (result.error) return setError(result.error)
      notify.success(result.done)
      setText("")
      setFile(null)
      router.refresh()
      // Ready for the next paste: back to the box, which stays while lines are still waiting.
      requestAnimationFrame(() => box.current?.querySelector("textarea")?.focus({ preventScroll: true }))
    })

  return (
    <Card className="ops-bench p-5 md:p-7">
      {/* Cmd or Ctrl + Enter delivers from the paste box, so a paste-and-send needs no mouse. */}
      <VStack
        gap={5}
        onKeyDown={(e: React.KeyboardEvent) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canSave) {
            e.preventDefault()
            save()
          }
        }}
      >
        <VStack gap={2}>
          <Heading level={3} accessibilityLevel={2} className="ops-title">
            Add numbers
          </Heading>
          <Text type="supporting" as="p">
            One line per number: phone number, account number and PIN, separated by tabs, commas or spaces. PINs for this carrier are{" "}
            {pinRule}. Lines you don&apos;t deliver now stay in the queue.
          </Text>
        </VStack>

        {error && <FormAlert isFocusOnMount>{error}</FormAlert>}

        {/* The column names sit over the tab stops, so a paste from a spreadsheet lines up under them. */}
        <VStack ref={box} className="ops-well" data-bad={blocked ? "" : undefined}>
          <div aria-hidden className="ops-ruler">
            <span>Phone number</span>
            <span>Account</span>
            <span>PIN</span>
          </div>
          <TextArea
            label="Paste lines"
            isLabelHidden
            value={text}
            onChange={(v) => {
              setText(v)
              setError(undefined)
            }}
            rows={6}
            placeholder={"2125550147\t88401234\t5521\n2125550148\t88401235\t0193"}
            hasSpellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            hasAutoCorrect={false}
            containerClassName="num-field num-example"
          />
        </VStack>

        <VStack gap={4} className="ops-deliver p-4 md:p-5" data-ready={canSave ? "" : undefined}>
          {waiting <= MAX_CELLS && (
            <div aria-hidden className="ops-cells" style={{ "--cells": cells } as React.CSSProperties}>
              {Array.from({ length: cells }, (_, i) => (
                <span key={i} data-on={i < Math.min(ready, waiting) ? "ready" : i < pasted ? "bad" : undefined} />
              ))}
            </div>
          )}
          <HStack gap={4} align="center" justify="between" wrap="wrap">
            <HStack gap={3} align="center" className="min-w-0">
              <span className="figure text-5xl">{ready > 0 ? ready : waiting}</span>
              <Text>
                {ready > 0 ? (
                  <>
                    of{" "}
                    <Text type="inherit" className="num">
                      {waiting}
                    </Text>{" "}
                    ready
                    {ready < waiting && !blocked ? `, ${plural(waiting - ready, "number")} will stay in the queue` : ""}
                  </>
                ) : (
                  `${waiting === 1 ? "number" : "numbers"} waiting`
                )}
              </Text>
            </HStack>
            <HStack gap={3} align="center">
              <Text type="supporting" className="hidden sm:inline">
                <Kbd keys="mod+enter" />
              </Text>
              <Button
                variant="primary"
                size="lg"
                label={ready ? `Deliver ${plural(ready, "number")}` : "Deliver numbers"}
                onClick={save}
                isDisabled={!canSave}
                tooltip={
                  canSave || pending
                    ? undefined
                    : reading
                      ? "Reading the file"
                      : ready === 0
                        ? "Paste or upload lines first"
                        : "Fix the lines above first"
                }
                isLoading={pending}
              />
            </HStack>
          </HStack>
        </VStack>

        {text.trim() && (
          <VStack gap={3} aria-live="polite">
            {parsed.problems.length > 0 && (
              <Banner
                className="motion-enter"
                status="error"
                title={`${plural(parsed.problems.length, "line needs", "lines need")} fixing before you can save`}
                description="Correct or remove these lines."
                collapsible={false}
              >
                <List hasDividers>
                  {parsed.problems.slice(0, SHOWN_PROBLEMS).map((p) => (
                    <ListItem
                      key={p.row}
                      label={
                        <Text>
                          <Text type="inherit" weight="semibold">
                            Line{" "}
                            <Text type="inherit" className="num">
                              {p.row}
                            </Text>
                          </Text>
                          <Text type="inherit" color="secondary">
                            : {p.text}
                          </Text>
                        </Text>
                      }
                    />
                  ))}
                  {parsed.problems.length > SHOWN_PROBLEMS && (
                    <ListItem label={<Text type="supporting">And {plural(parsed.problems.length - SHOWN_PROBLEMS, "more line")}.</Text>} />
                  )}
                </List>
              </Banner>
            )}
            {parsed.overBy > 0 && (
              <Banner
                className="motion-enter"
                status="warning"
                title={`This order is waiting for ${plural(waiting, "number")}. Remove ${plural(parsed.overBy, "line")}.`}
                collapsible={false}
              />
            )}
          </VStack>
        )}

        <FileInput
          label="Or upload a file"
          description="Excel (.xlsx) or CSV with the same columns. The first sheet is loaded above for review."
          value={file}
          onChange={upload}
          accept=".xlsx,.csv,.txt,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          maxSize={5 * 1024 * 1024}
          isLoading={reading}
          status={fileError ? { type: "error", message: fileError } : undefined}
        />
      </VStack>
    </Card>
  )
}
