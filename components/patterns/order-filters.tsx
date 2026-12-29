"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import type { ISODateString } from "@astryxdesign/core/Calendar"
import { DateInput } from "@astryxdesign/core/DateInput"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { Selector } from "@astryxdesign/core/Selector"
import { TextInput } from "@astryxdesign/core/TextInput"
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Option = { value: string; label: string }
type Day = ISODateString

/**
 * Search and filters for an order list, as a plain GET form: the filtered view is a URL, so it
 * survives reload and back, and the export links can reuse it. The status stays as chosen in
 * the tabs above. On a phone only the search shows; the other four controls fold behind a
 * "Filters" button that names how many are set, and open by themselves when any is.
 */
export function OrderFilters({
  action,
  values,
  carriers,
  dealers,
  searchPlaceholder,
}: {
  action: string
  values: { status?: string; q: string; carrier?: string; dealer?: string; from?: string; to?: string }
  carriers: Option[]
  dealers?: Option[]
  searchPlaceholder: string
}) {
  const [q, setQ] = useState(values.q)
  const [carrier, setCarrier] = useState<string | null>(values.carrier ?? null)
  const [dealer, setDealer] = useState<string | null>(values.dealer ?? null)
  const [from, setFrom] = useState(values.from as Day | undefined)
  const [to, setTo] = useState(values.to as Day | undefined)
  const active = Boolean(values.q || values.carrier || values.dealer || values.from || values.to)
  const set = [values.carrier, values.dealer, values.from, values.to].filter(Boolean).length
  const [open, setOpen] = useState(set > 0)
  const fold = open ? undefined : "max-sm:hidden"

  return (
    <form role="search" aria-label="Filter orders" action={action}>
      {values.status && <input type="hidden" name="status" value={values.status} />}
      {from && <input type="hidden" name="from" value={from} />}
      {to && <input type="hidden" name="to" value={to} />}
      <HStack gap={3} align="end" wrap="wrap">
        <TextInput
          label="Search orders"
          isLabelHidden
          htmlName="q"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder={searchPlaceholder}
          value={q}
          onChange={setQ}
          // The search takes what the row has left (down to 10rem), so the filters and the
          // Filter button stay on one line beside it at 1440px, with the console's dealer picker.
          containerClassName="min-w-0 flex-1 sm:min-w-40 sm:max-w-md"
        />
        <Button
          variant="secondary"
          label={set ? `Filters (${set})` : "Filters"}
          icon={<Icon icon={SlidersHorizontalIcon} size="sm" />}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="sm:hidden"
        />
        <Selector
          label="Carrier"
          isLabelHidden
          htmlName="carrier"
          placeholder="All carriers"
          options={carriers}
          value={carrier}
          onChange={setCarrier}
          hasClear
          containerClassName={cn("w-full sm:w-48", fold)}
        />
        {dealers && (
          <Selector
            label="Dealer"
            isLabelHidden
            htmlName="dealer"
            placeholder="All dealers"
            options={dealers}
            value={dealer}
            onChange={setDealer}
            hasClear
            hasSearch={dealers.length > 8}
            containerClassName={cn("w-full sm:w-52", fold)}
          />
        )}
        <DateInput
          label="From"
          isLabelHidden
          placeholder="From date"
          format="date"
          value={from}
          onChange={setFrom}
          max={to}
          hasClear
          containerClassName={cn("w-full sm:w-48", fold)}
        />
        <DateInput
          label="To"
          isLabelHidden
          placeholder="To date"
          format="date"
          value={to}
          onChange={setTo}
          min={from}
          hasClear
          containerClassName={cn("w-full sm:w-48", fold)}
        />
        <HStack gap={2} className={fold}>
          <Button type="submit" variant="secondary" label="Filter" icon={<Icon icon={SearchIcon} size="sm" />} />
          {active && (
            <Button
              variant="ghost"
              label="Clear filters"
              href={values.status ? `${action}?status=${values.status}` : action}
            />
          )}
        </HStack>
      </HStack>
    </form>
  )
}
