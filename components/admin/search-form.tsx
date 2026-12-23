"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { HStack } from "@astryxdesign/core/HStack"
import { VStack } from "@astryxdesign/core/VStack"
import { TextInput } from "@astryxdesign/core/TextInput"
import { Icon } from "@astryxdesign/core/Icon"
import { SearchIcon } from "lucide-react"

/** A GET search box for list pages: submits `q` (and any kept filters) to the same page. */
export function SearchForm({
  label,
  placeholder,
  defaultValue = "",
  keep = {},
}: {
  label: string
  placeholder: string
  defaultValue?: string
  /** Other query parameters to keep, for example the status filter. */
  keep?: Record<string, string>
}) {
  const [q, setQ] = useState(defaultValue)
  return (
    <form role="search" className="w-full max-w-md">
      <HStack gap={2} align="end">
        <VStack className="min-w-0 flex-1">
          <TextInput
            label={label}
            isLabelHidden
            value={q}
            onChange={setQ}
            htmlName="q"
            type="search"
            placeholder={placeholder}
            autoComplete="off"
          />
        </VStack>
        {Object.entries(keep).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <Button
          type="submit"
          variant="secondary"
          icon={<Icon icon={SearchIcon} size="sm" />}
          isIconOnly
          label="Search"
        />
      </HStack>
    </form>
  )
}
