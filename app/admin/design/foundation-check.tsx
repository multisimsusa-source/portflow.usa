"use client"

import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Table } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ActionButton } from "@/components/patterns/action-button"
import { CheckField, ChoiceCards, TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { SubmitButton } from "@/components/patterns/submit-button"

const rows = [
  { order: "PF-1003", dealer: "Northside Wireless", carrier: "Verizon", total: "$56.00" },
  { order: "PF-1002", dealer: "Northside Wireless", carrier: "T-Mobile", total: "$36.00" },
]

const swatches = [
  { name: "Cobalt: actions, links, focus", className: "bg-primary text-primary-foreground" },
  { name: "Tangerine: waiting and arriving only", className: "bg-live text-foreground" },
  { name: "Map 1 to 5: map tiles and carrier identity", className: "bg-map-1 text-map-ink-1" },
  { name: "", className: "bg-map-2 text-map-ink-2" },
  { name: "", className: "bg-map-3 text-map-ink-3" },
  { name: "", className: "bg-map-4 text-map-ink-4" },
  { name: "", className: "bg-map-5 text-map-ink-5" },
]

/**
 * The living reference for Portflow on Astryx: theme `src/themes/portflow`,
 * patterns in `components/patterns`. Every new shared part shows up here.
 */
export function FoundationCheck() {
  return (
    <main data-foundation-check className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 sm:px-6">
      <PageHeader
        title="Portflow design system"
        description="Astryx with the Portflow theme. Press D to switch light and dark. Development only."
      />

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Colour roles</Heading>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {swatches.map((s, i) => (
              <div key={i} className={`flex min-h-16 items-end rounded-md p-2 text-xs font-semibold ${s.className}`}>
                {s.name}
              </div>
            ))}
          </div>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Status</Heading>
          <HStack gap={2} wrap="wrap">
            <StatusTag tone="live">Waiting</StatusTag>
            <StatusTag tone="success">Delivered</StatusTag>
            <StatusTag tone="brand">Partly completed</StatusTag>
            <StatusTag tone="danger">Refunded</StatusTag>
            <StatusTag tone="neutral">Switched off</StatusTag>
          </HStack>
          <FormAlert tone="success">Order placed. $36.00 was taken from your wallet.</FormAlert>
          <FormAlert>Your balance is $12.00 short for this order.</FormAlert>
        </VStack>
      </Card>

      <Card>
        <form onSubmit={(e) => e.preventDefault()}>
          <VStack gap={5}>
            <Heading level={2}>Form fields</Heading>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="zip" label="Zip code" hint="Where the numbers will be used." mono inputMode="numeric" defaultValue="60614" />
              <TextField name="area_code" label="Area code" mono inputMode="numeric" defaultValue="31" error="Enter three digits." />
              <TextField name="business" label="Business name" />
              <TextField name="note" label="Private note" optional hint="Only you see this." />
            </div>
            <ChoiceCards
              name="fulfilment"
              label="How numbers are supplied"
              defaultValue="manual"
              choices={[
                { value: "manual", label: "By your team", description: "Orders go to the fulfilment queue." },
                { value: "automatic", label: "From a supplier", description: "The queue takes over if it is slow." },
              ]}
            />
            <CheckField name="active" label="Switched on" hint="Dealers can order it and the website lists it." />
            <HStack gap={2}>
              <SubmitButton>Save</SubmitButton>
              <ActionButton label="Switch off" action={async () => ({ done: "Switched off (demo)." })} confirm={{ title: "Switch off this carrier?", description: "Demo confirmation.", action: "Switch off", destructive: true }} />
            </HStack>
          </VStack>
        </form>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Table</Heading>
          <Table
            data={rows}
            idKey="order"
            columns={[
              { key: "order", header: "Order", renderCell: (r) => <span className="num">{r.order}</span> },
              { key: "dealer", header: "Dealer" },
              { key: "carrier", header: "Carrier" },
              { key: "total", header: "Total", align: "end", renderCell: (r) => <span className="num">{r.total}</span> },
            ]}
          />
          <Text type="supporting">Numbers people compare or read out use Geist Mono; words never do.</Text>
        </VStack>
      </Card>
    </main>
  )
}
