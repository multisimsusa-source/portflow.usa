"use client"

import { FeedbackCheck } from "./feedback-check"
import { MotionCheck } from "./motion-check"

import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { ListItem } from "@astryxdesign/core/List"
import { HStack } from "@astryxdesign/core/HStack"
import { Table } from "@astryxdesign/core/Table"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { Face } from "@/components/admin/setup/face"
import { ActionButton } from "@/components/patterns/action-button"
import { CarrierMark, CarrierTag } from "@/components/patterns/carrier-mark"
import { CopyButton } from "@/components/patterns/copy-button"
import { Elapsed } from "@/components/patterns/elapsed"
import {
  CheckField,
  ChoiceCards,
  TextField,
} from "@/components/patterns/fields"
import { ExportButtons } from "@/components/patterns/export-buttons"
import {
  LedgerTable,
  type LedgerEntry,
} from "@/components/patterns/ledger-table"
import { ListCard } from "@/components/patterns/list-card"
import { OrderFilters } from "@/components/patterns/order-filters"
import { PageHeader } from "@/components/patterns/page-header"
import { Pager } from "@/components/patterns/pager"
import { FactList, Stat, StatGrid } from "@/components/patterns/stat"
import { ActiveTag, StatusTag } from "@/components/patterns/status-tag"
import { Count } from "@/components/patterns/count"
import { ColumnChart, TrendChart, dollarTick, type ChartPoint } from "@/components/patterns/charts"
import { SettingsSection } from "@/components/patterns/settings-section"
import { SubmitButton } from "@/components/patterns/submit-button"
import { ThemeToggle } from "@/components/patterns/theme-toggle"
import { SiteTheme } from "@/components/site/site-theme"
import { StepNumber } from "@/components/patterns/step-number"
import { BrandMark, ShellBrand, Wordmark } from "@/components/patterns/wordmark"

// Sample figures for the chart demo only, labelled as such on the page.
const sampleCounts: ChartPoint[] = [3, 5, 2, 0, 4, 7, 6, 8, 5, 3, 9, 6, 4, 11].map((n, i) => ({
  key: `c${i}`,
  tick: String(i + 16),
  title: `Sample day ${i + 1}`,
  value: n,
  valueText: `${n} orders`,
}))
const sampleSales: ChartPoint[] = [4200, 6100, 3800, 0, 5300, 9100, 7700, 10400, 6200, 4100, 11800, 8000, 5200, 13900].map((c, i) => ({
  key: `s${i}`,
  tick: `Dec ${i + 16}`,
  title: `Sample day ${i + 1}`,
  value: c * 10,
  valueText: `$${(c / 10).toFixed(2)}`,
}))

const rows = [
  {
    order: "PF-1003",
    dealer: "Northside Wireless",
    carrier: "Verizon",
    total: "$56.00",
  },
  {
    order: "PF-1002",
    dealer: "Northside Wireless",
    carrier: "T-Mobile",
    total: "$36.00",
  },
]

// Demo wallet rows; not real dealers or payments.
const ledger: LedgerEntry[] = [
  {
    id: 3,
    kind: "refund",
    amount_cents: 2800,
    balance_after_cents: 47200,
    reference: null,
    note: "Area code 312 not available",
    created_at: "2026-12-22T15:10:00Z",
    order_number: 1003,
  },
  {
    id: 2,
    kind: "order_payment",
    amount_cents: 5600,
    balance_after_cents: 44400,
    reference: null,
    note: null,
    created_at: "2026-12-22T14:02:00Z",
    order_number: 1003,
  },
  {
    id: 1,
    kind: "funds_added",
    amount_cents: 50000,
    balance_after_cents: 50000,
    reference: "Demo transfer",
    note: null,
    created_at: "2026-12-22T09:30:00Z",
    order_number: null,
  },
]

const carriers = [
  { name: "T-Mobile", slug: "t-mobile" },
  { name: "Verizon", slug: "verizon" },
  { name: "AT&T", slug: "att" },
  { name: "Boost Mobile", slug: "boost-mobile" },
  { name: "US Cellular", slug: "us-cellular" },
  { name: "New carrier", slug: "new-carrier" },
]

const swatches = [
  {
    name: "Ink: the logo's navy, for words",
    className: "bg-foreground text-background",
  },
  {
    name: "Emerald: actions, one per view",
    className: "bg-primary text-primary-foreground",
  },
  {
    name: "Logo green: the logo only",
    className: "bg-logo text-primary-foreground",
  },
  {
    name: "Canvas: quiet bands",
    className: "border bg-canvas text-foreground",
  },
  {
    name: "Muted: small fills, map tiles",
    className: "bg-muted text-muted-foreground",
  },
  {
    name: "Tangerine: waiting and arriving only",
    className: "bg-live text-foreground",
  },
  {
    name: "Map 1: initials of a carrier with no logo, nothing else",
    className: "bg-map-1 text-map-ink-1",
  },
]

/**
 * The living reference for Portflow on Astryx: theme `src/themes/portflow`,
 * patterns in `components/patterns`. Every new shared part shows up here.
 */
export function FoundationCheck() {
  return (
    <main
      data-foundation-check
      className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-10 sm:px-6"
    >
      <PageHeader
        title="PortFlow USA design system"
        description="Astryx with the PortFlow USA theme. Press D to switch light and dark. Development only."
      />

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Colour roles</Heading>
          <Grid columns={{ minWidth: 180 }} gap={2}>
            {swatches.map((s, i) => (
              // A swatch is the colour role itself, so it stays a classed box.
              <div
                key={i}
                className={`flex min-h-16 items-end rounded-md p-2 text-xs font-semibold ${s.className}`}
              >
                {s.name}
              </div>
            ))}
          </Grid>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Website headings</Heading>
          <Text as="p" className="heading-page">
            Page title
          </Text>
          <Text as="p" className="heading-section">
            Section title
          </Text>
          <Text as="p" className="heading-block">
            Block title
          </Text>
          <Text as="p" className="heading-item">
            Item title
          </Text>
          <Text type="supporting">
            Four steps, nothing in between; the website sets them larger, in Outfit. Every website page opens with Become
            a dealer and WhatsApp and ends with ClosingCta
            (components/site/closing-cta.tsx). Links have no permanent
            underline; steps are numbered 1, 2, 3 on StepNumber tiles.
          </Text>
        </VStack>
      </Card>

      <SiteTheme isPage={false}>
        <VStack gap={4} className="site-aurora p-6">
          <Heading level={2} className="heading-block">
            Website surfaces
          </Heading>
          <HStack gap={2} wrap="wrap">
            <Button variant="primary" size="lg" label="Become a dealer" />
            <Button variant="secondary" size="lg" label="See prices" />
          </HStack>
          <VStack className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {["t-mobile", "verizon", "att", "boost-mobile", "metro", "us-cellular", "any other carrier"].map((slug) => (
              <div key={slug} data-carrier={slug} className="surface-carrier rounded-3xl p-6">
                <Text weight="semibold">{slug}</Text>
              </div>
            ))}
            <div className="surface-bright rounded-3xl p-6">
              <Text weight="semibold">surface-bright</Text>
            </div>
            <div className="site-panel rounded-3xl p-6">
              <Text weight="semibold">site-panel</Text>
            </div>
          </VStack>
        </VStack>
      </SiteTheme>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Actions</Heading>
          <HStack gap={2} wrap="wrap">
            <Button variant="primary" label="Place order" />
            <Button variant="secondary" label="Export to Excel" />
            <Button variant="ghost" label="Cancel" />
            <Button variant="destructive" label="Refund 2 lines" />
            <Button variant="primary" label="Saving" isLoading />
            <Button variant="primary" label="Place order" isDisabled />
          </HStack>
          <HStack gap={2} wrap="wrap">
            <CopyButton text="3125550147" label="Copy number" />
            <CopyButton text="3125550147" label="Copy number" iconOnly />
            <ThemeToggle />
          </HStack>
          <Text type="supporting">
            Secondary is the outline action and stays solid on coloured grounds.
          </Text>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Brand and carriers</Heading>
          <Wordmark />
          <HStack gap={8} wrap="wrap" vAlign="center">
            <ShellBrand href="#" surface="Dealer portal" />
            <ShellBrand href="#" surface="Owner console" isCollapsed />
          </HStack>
          <HStack gap={3} wrap="wrap">
            {carriers.map((c, i) => (
              <CarrierMark
                key={c.slug}
                name={c.name}
                slug={c.slug}
                logoUrl={null}
                index={i}
              />
            ))}
          </HStack>
          <Text type="supporting">
            Logos come from an upload, else the bundled file in public/carriers,
            in a landscape frame on white. A carrier with neither shows its
            initials.
          </Text>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>The cut and the navy ground</Heading>
          <Text type="supporting">
            Every bar of the PF mark ends in a 45 degree cut at the bottom
            right. Filled shapes take the same cut (.cut, .cut-sm, .cut-xs):
            photos, the navy panel, step numbers, the lit map tile. Bordered
            shapes never do. .surface-navy is the logo&apos;s navy as a ground
            with light text and Astryx parts re-pointed to suit; it is the
            closing panel and the sign-in panel.
          </Text>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StepNumber n={1} />
            <StepNumber n={2} />
            <StepNumber n={3} size="lg" />
            <HStack
              as="span"
              justify="center"
              align="center"
              className="cut-xs size-6 rounded-sm bg-primary text-xs font-medium text-primary-foreground"
            >
              IL
            </HStack>
          </HStack>
          <VStack
            gap={4}
            hAlign="start"
            className="surface-navy cut rounded-2xl p-8"
          >
            <BrandMark className="h-12" />
            <Text as="p" className="heading-block">
              Start ordering port numbers
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button variant="primary" label="Become a dealer" />
              <Button variant="secondary" label="Chat on WhatsApp" />
            </HStack>
          </VStack>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Figures</Heading>
          {/* StatGrid + Stat (components/patterns/stat.tsx): figures only. Demo values. */}
          <StatGrid>
            <Stat
              label="Balance"
              value="$472.00"
              href="#"
              sub="Whole cell links when href is set"
            />
            <Stat
              label="Waiting"
              value={3}
              tone="live"
              sub="In 1 processing order"
            />
            <Stat label="Delivered" value={5} of={8} />
            <Stat
              label="Balance"
              value="$0.00"
              tone="danger"
              sub="Danger when empty"
            />
          </StatGrid>
          <Text type="supporting">
            One tile may lead (isLead) and one may be lit (tone brand). isWide spans two columns:
          </Text>
          <StatGrid>
            <Stat label="Numbers waiting" value={12} sub="In 4 orders" tone="live" isLead />
            <Stat label="Sales this month" value="$1,240.00" sub="Demo figure" tone="brand" isWide />
            <Stat label="Orders today" value={6} />
            <Stat label="Access requests" value={2} />
          </StatGrid>
          <HStack gap={4} wrap="wrap">
            <CarrierTag name="T-Mobile" />
            <CarrierTag name="Verizon" />
            <CarrierTag name="AT&T" />
          </HStack>
          <Text type="supporting">
            Words that are not figures go in FactList (Astryx MetadataList), plain
            label over value, no box:
          </Text>
          <FactList
            facts={[
              { label: "Fulfilment", value: "By hand" },
              { label: "Valid for", value: "5 days from delivery" },
              { label: "Area code", value: "312", isMono: true },
            ]}
          />
          <Text type="supporting">
            Rows in a card (the phone form of every table) are ListCard
            (components/patterns/list-card.tsx): the card&apos;s 20px inset is the row
            text&apos;s line, and hover and dividers run edge to edge. Demo rows.
          </Text>
          <ListCard>
            <ListItem href="#" label={<Text weight="semibold" className="num">PF-1042</Text>} description="12 Verizon in 312" />
            <ListItem href="#" label={<Text weight="semibold" className="num">PF-1041</Text>} description="3 T-Mobile in 212" />
          </ListCard>
          <Text type="supporting">
            PageHeader (components/patterns/page-header.tsx) opens every portal
            and console page: way back, h1 (mono for order numbers), status tag,
            one line, actions.
          </Text>
          <PageHeader
            back={{ href: "#", label: "Orders" }}
            title="PF-1042"
            isTitleMono
            status={<StatusTag tone="live">Processing</StatusTag>}
            description="12 numbers of Verizon in area code 312. Demo order."
          />
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Charts</Heading>
          <Text type="supporting">
            ColumnChart and TrendChart (components/patterns/charts.tsx) run on Recharts with theme
            tokens: one series in the brand ink, today in the primary emerald, hairline grid, a
            hover tooltip and a screen-reader table. Sample data below, not real orders.
          </Text>
          <Grid columns={{ minWidth: 320, max: 2 }} gap={6}>
            <ColumnChart data={sampleCounts} caption="Sample: orders per day" valueLabel="Orders" />
            <TrendChart data={sampleSales} caption="Sample: sales per day" valueLabel="Sales" formatTick={dollarTick} isMoney />
          </Grid>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Settings section</Heading>
          <Text type="supporting">
            SettingsSection (components/patterns/settings-section.tsx) lays out Settings and Account:
            name and purpose on the left third from 1024px, fields on the right, stacked on phones.
          </Text>
          <SettingsSection
            id="design-settings-demo"
            title="Orders"
            description="Limits for every dealer order."
          >
            <Text>Fields go here.</Text>
          </SettingsSection>
          <Text type="supporting">The same section with layout=&quot;stack&quot; and layout=&quot;deck&quot;:</Text>
          <Grid columns={{ minWidth: 320 }} gap={4}>
            <SettingsSection id="design-section-stack" title="Password" description="For the owner account." layout="stack">
              <Text>Fields go here.</Text>
            </SettingsSection>
            <SettingsSection id="design-section-deck" title="Orders" description="A few large dials." layout="deck">
              <Text>Fields go here.</Text>
            </SettingsSection>
          </Grid>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Account face</Heading>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <Face name="Northside Wireless" size="xl" />
            <Face name="Bay Street Mobile" size="lg" />
            <Face name="Night agent" />
            <Face name="" />
          </HStack>
          <Text type="supporting">Initials on a lit tile, always beside the account&apos;s name.</Text>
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
            <ActiveTag isActive />
            <ActiveTag isActive={false} />
          </HStack>
          <Text type="supporting">
            Count (components/patterns/count.tsx) rides on nav rows, tabs and card titles: a mono
            figure, never a pill. Tangerine for numbers waiting, muted for every other tally.
          </Text>
          <HStack gap={6} wrap="wrap">
            <HStack gap={2} align="center">
              <Text>Queue</Text>
              <Count value={58} tone="live" />
            </HStack>
            <HStack gap={2} align="center">
              <Text>Access requests</Text>
              <Count value={23} />
            </HStack>
          </HStack>
          <HStack gap={4} wrap="wrap">
            <Text>
              In the queue for{" "}
              <Elapsed
                since="2026-12-22T14:02:00Z"
                now={Date.parse("2026-12-22T14:14:00Z")}
                isFrozen
                tone="live"
              />
            </Text>
            <Text color="secondary">
              Waited{" "}
              <Elapsed
                since="2026-12-22T09:30:00Z"
                now={Date.parse("2026-12-22T14:14:00Z")}
                isFrozen
              />
            </Text>
          </HStack>
          <Text type="supporting">
            Elapsed (components/patterns/elapsed.tsx) ticks every 30 seconds;
            tangerine only while the work is still waiting. Demo times.
          </Text>
        </VStack>
      </Card>

      <FeedbackCheck />

      <MotionCheck />

      <Card>
        <form onSubmit={(e) => e.preventDefault()}>
          <VStack gap={5}>
            <Heading level={2}>Form fields</Heading>
            <Grid columns={{ minWidth: 260, max: 2 }} gap={5}>
              <TextField
                name="zip"
                label="Zip code"
                hint="Where the numbers will be used."
                mono
                inputMode="numeric"
                defaultValue="60614"
              />
              <TextField
                name="area_code"
                label="Area code"
                mono
                inputMode="numeric"
                defaultValue="31"
                error="Enter three digits."
              />
              <TextField name="business" label="Business name" />
              <TextField
                name="note"
                label="Private note"
                optional
                hint="Visible only to you."
              />
            </Grid>
            <ChoiceCards
              name="fulfilment"
              label="Fulfilment"
              defaultValue="manual"
              columns={2}
              choices={[
                {
                  value: "manual",
                  label: "By hand",
                  description: "Orders go straight to the queue.",
                },
                {
                  value: "automatic",
                  label: "Automatic",
                  description: "Sent to the supplier first.",
                },
              ]}
            />
            <CheckField
              name="active"
              label="Active"
              hint="Dealers can order it and the website lists it."
            />
            <HStack gap={2}>
              <SubmitButton>Save</SubmitButton>
              <ActionButton
                label="Switch off"
                action={async () => ({ done: "Carrier switched off (demo)." })}
                confirm={{
                  title: "Switch off this carrier?",
                  description: "Demo confirmation.",
                  action: "Switch off",
                  destructive: true,
                }}
              />
            </HStack>
          </VStack>
        </form>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Order filters and export</Heading>
          <OrderFilters
            action="/admin/design"
            values={{ q: "" }}
            carriers={[
              { value: "t-mobile", label: "T-Mobile" },
              { value: "verizon", label: "Verizon" },
            ]}
            dealers={[{ value: "northside", label: "Northside Wireless" }]}
            searchPlaceholder="Order or dealer"
          />
          <ExportButtons href="/admin/design" isDisabled />
          <Text type="supporting">
            Lists filter through a GET form, so a filtered view is a link and its export uses the
            same filters. Dealers see the same form without the dealer picker.
          </Text>
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Table</Heading>
          <Table
            data={rows}
            idKey="order"
            columns={[
              {
                key: "order",
                header: "Order",
                renderCell: (r) => <Text className="num">{r.order}</Text>,
              },
              { key: "dealer", header: "Dealer" },
              { key: "carrier", header: "Carrier" },
              {
                key: "total",
                header: "Total",
                align: "end",
                renderCell: (r) => <Text className="num">{r.total}</Text>,
              },
            ]}
          />
          <Text type="supporting">
            Numbers people compare or read out use Roboto Mono; words never do.
          </Text>
          <Pager
            page={2}
            pageSize={25}
            total={140}
            href={(page) => `/admin/design?page=${page}`}
          />
        </VStack>
      </Card>

      <Card>
        <VStack gap={4}>
          <Heading level={2}>Wallet history</Heading>
          <LedgerTable entries={ledger} orderBase="/admin/orders" />
        </VStack>
      </Card>
    </main>
  )
}
