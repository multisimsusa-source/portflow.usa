"use client"

import { useState } from "react"
import { Badge } from "@astryxdesign/core/Badge"
import { Banner } from "@astryxdesign/core/Banner"
import { Button as AxButton } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Table as AxTable } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { TextInput } from "@astryxdesign/core/TextInput"
import { VStack } from "@astryxdesign/core/VStack"

import { FormAlert } from "@/components/patterns/form-alert"
import { StatusTag } from "@/components/patterns/status-tag"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const rows = [
  { order: "PF-1003", dealer: "Northside Wireless", carrier: "Verizon", total: "$56.00" },
  { order: "PF-1002", dealer: "Northside Wireless", carrier: "T-Mobile", total: "$36.00" },
]

export function FoundationCheck() {
  const [zip, setZip] = useState("60614")
  return (
    <main data-foundation-check className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="type-page-title">Astryx foundation check</h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Left: Astryx components under the Portflow theme. Right: the components the app uses today. Press D to switch light and dark.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <VStack gap={5}>
            <Heading level={2}>Astryx</Heading>
            <HStack gap={2}>
              <AxButton label="Place order" variant="primary" />
              <AxButton label="Export" variant="secondary" />
              <AxButton label="Refund" variant="destructive" />
            </HStack>
            <TextInput label="Zip code" description="Five digits, where the numbers will be used." value={zip} onChange={setZip} />
            <HStack gap={2}>
              <Badge variant="success" label="Delivered" />
              <Badge variant="info" label="Partly completed" />
              <Badge variant="error" label="Refunded" />
            </HStack>
            <Banner status="success" title="Order placed. $36.00 was taken from your wallet." collapsible={false} />
            <AxTable
              data={rows}
              idKey="order"
              columns={[
                { key: "order", header: "Order" },
                { key: "dealer", header: "Dealer" },
                { key: "carrier", header: "Carrier" },
                { key: "total", header: "Total", align: "end" },
              ]}
            />
            <Text type="supporting">Supporting text in the theme&apos;s secondary colour.</Text>
          </VStack>
        </Card>

        <section className="flex flex-col gap-5 rounded-lg border bg-card p-5">
          <h2 className="type-title text-xl">Current</h2>
          <div className="flex flex-wrap gap-2">
            <Button>Place order</Button>
            <Button variant="outline">Export</Button>
            <Button variant="destructive">Refund</Button>
          </div>
          <Field>
            <FieldLabel htmlFor="zip-current">Zip code</FieldLabel>
            <Input id="zip-current" defaultValue="60614" className="num" />
            <FieldDescription>Five digits, where the numbers will be used.</FieldDescription>
          </Field>
          <div className="flex flex-wrap gap-2">
            <StatusTag tone="success">Delivered</StatusTag>
            <StatusTag tone="brand">Partly completed</StatusTag>
            <StatusTag tone="danger">Refunded</StatusTag>
          </div>
          <FormAlert tone="success">Order placed. $36.00 was taken from your wallet.</FormAlert>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Order</TableHead>
                  <TableHead>Dealer</TableHead>
                  <TableHead>Carrier</TableHead>
                  <TableHead className="pr-4 text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.order}>
                    <TableCell className="num pl-4">{r.order}</TableCell>
                    <TableCell>{r.dealer}</TableCell>
                    <TableCell>{r.carrier}</TableCell>
                    <TableCell className="num pr-4 text-right">{r.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="text-sm text-muted-foreground">Supporting text in the theme&apos;s secondary colour.</p>
        </section>
      </div>
      <Grid columns={1} gap={2}>
        <Text type="supporting">Grid and stacks render; spacing comes from the theme.</Text>
      </Grid>
    </main>
  )
}
