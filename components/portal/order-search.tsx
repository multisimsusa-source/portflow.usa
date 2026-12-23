"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { Icon } from "@astryxdesign/core/Icon"
import { TextInput } from "@astryxdesign/core/TextInput"
import { SearchIcon } from "lucide-react"

/** Find one order by its number; a plain GET form, so the result is a shareable URL. */
export function OrderSearch({ status, q }: { status?: string; q: string }) {
  const [value, setValue] = useState(q)
  return (
    <form role="search" action="/portal/orders" className="w-full max-w-md">
      <HStack gap={2} align="end">
        {status && <input type="hidden" name="status" value={status} />}
        <TextInput
          label="Order number"
          isLabelHidden
          htmlName="q"
          inputMode="numeric"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Order number, e.g. 1042"
          value={value}
          onChange={setValue}
          containerClassName="num-field min-w-0 flex-1"
        />
        <Button
          type="submit"
          variant="secondary"
          label="Find order"
          isIconOnly
          icon={<Icon icon={SearchIcon} size="sm" />}
        />
      </HStack>
    </form>
  )
}
