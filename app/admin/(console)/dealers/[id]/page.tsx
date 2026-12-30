import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Banner } from "@astryxdesign/core/Banner"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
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
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { carrierSlug } from "@/components/patterns/carrier-mark"
import { PageHeader } from "@/components/patterns/page-header"
import { SettingsSection } from "@/components/patterns/settings-section"
import { DealerForm } from "@/components/admin/dealer-form"
import { Face } from "@/components/admin/setup/face"
import { FundsForm } from "@/components/admin/funds-forms"
import { MoreLink } from "@/components/site/more-link"
import { LinkTabs } from "@/components/patterns/link-tabs"
import { PriceRow } from "@/components/admin/price-row"
import { ActionButton } from "@/components/patterns/action-button"
import { UrlNotice } from "@/components/patterns/url-notice"
import { LedgerTable } from "@/components/patterns/ledger-table"
import { Pager, pageOf } from "@/components/patterns/pager"
import { ActiveTag } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import {
  addFunds,
  removeFunds,
  sendSignInLink,
  setAccountActive,
  setDealerPrice,
  updateDealer,
} from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { getLedgerPage } from "@/lib/data/ledger"
import { date, money, phone } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

const tabs = [
  { id: "funds", label: "Funds and orders" },
  { id: "prices", label: "Prices" },
  { id: "wallet", label: "Wallet history" },
  { id: "details", label: "Details" },
] as const
type Tab = (typeof tabs)[number]["id"]

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ tab?: string; page?: string; created?: string }>
}

/** The dealer's name in the tab, so several open dealers can be told apart. RLS returns nothing to non-admins. */
export async function generateMetadata({
  params,
}: Pick<Props, "params">): Promise<Metadata> {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/.test(id)) return { title: "Dealer" }
  const { data } = await (
    await createClient()
  )
    .from("dealers")
    .select("business_name")
    .eq("profile_id", id)
    .maybeSingle()
  return { title: data?.business_name ?? "Dealer" }
}

export default async function DealerPage({ params, searchParams }: Props) {
  await requireAdmin()
  const [{ id }, sp] = await Promise.all([params, searchParams])
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const tab: Tab = tabs.some((t) => t.id === sp.tab) ? (sp.tab as Tab) : "funds"

  const supabase = await createClient()
  const [{ data: dealer }, { data: balance }] = await Promise.all([
    supabase
      .from("dealers")
      .select(
        "profile_id, business_name, phone, note, created_at, profiles!inner(full_name, email, active)"
      )
      .eq("profile_id", id)
      .maybeSingle(),
    supabase.rpc("dealer_balance", { p_dealer_id: id }),
  ])
  if (!dealer) notFound()
  const p = dealer.profiles
  const base = `/admin/dealers/${id}`

  return (
    <VStack gap={8}>
      <div className="panel setup-account p-5 md:p-8 lg:p-10">
        <PageHeader
          breadcrumbs={[
            { href: "/admin/dealers", label: "Dealers" },
            { label: dealer.business_name },
          ]}
          title={dealer.business_name}
          media={<Face name={dealer.business_name} size="xl" />}
          status={<ActiveTag isActive={p.active} />}
          description={
            <>
              {p.full_name},{" "}
              <Text type="inherit" className="wrap-anywhere">
                {p.email}
              </Text>
              {dealer.phone && (
                <>
                  ,{" "}
                  <Text type="inherit" className="num whitespace-nowrap">
                    {phone(dealer.phone)}
                  </Text>
                </>
              )}
              . Added {date(dealer.created_at)}.
            </>
          }
          actions={
            <VStack
              gap={1}
              hAlign="start"
              className="surface-bright setup-balance"
            >
              <Text weight="semibold">Balance</Text>
              <span className="figure setup-balance-figure">
                {money(Number(balance ?? 0))}
              </span>
            </VStack>
          }
        />
      </div>

      {sp.created === "unsent" ? (
        <UrlNotice
          param="created"
          tone="warning"
          message={`Dealer created, but the invite email to ${p.email} couldn't be sent. Use "Send set-password link" to try again.`}
        />
      ) : (
        <UrlNotice
          param="created"
          message={`Dealer created. A set-password link was sent to ${p.email}.`}
        />
      )}
      {!p.active && (
        <Banner
          status="warning"
          title="This account is switched off"
          description="The dealer can't sign in or place orders. Their orders and wallet history are kept."
          endContent={
            <ActionButton
              label="Switch on"
              size="sm"
              action={setAccountActive.bind(null, id, true)}
            />
          }
          collapsible={false}
        />
      )}

      <LinkTabs
        label="Dealer sections"
        value={tab}
        hasDivider
        tabs={tabs.map((t) => ({
          value: t.id,
          label: t.label,
          href: t.id === "funds" ? base : `${base}?tab=${t.id}`,
        }))}
      />

      {tab === "funds" && (
        <FundsTab
          id={id}
          name={dealer.business_name}
          balanceCents={Number(balance ?? 0)}
        />
      )}
      {tab === "prices" && <PricesTab id={id} />}
      {tab === "wallet" && (
        <WalletTab id={id} page={pageOf(sp.page)} base={base} />
      )}
      {tab === "details" && (
        <VStack gap={8}>
          <SettingsSection
            id="business-heading"
            title="Business and contact"
            layout="stack"
            description="The private note is visible only to you."
          >
            <DealerForm
              action={updateDealer.bind(null, id)}
              submitLabel="Save details"
              values={{
                full_name: p.full_name,
                business_name: dealer.business_name,
                phone: dealer.phone,
                note: dealer.note,
              }}
            />
          </SettingsSection>
          <SettingsSection
            id="access"
            title="Sign-in"
            description="The sign-in email can't be changed. To use another email, switch this account off and add a new dealer."
          >
            <VStack gap={1}>
              <Text type="supporting">Sign-in email</Text>
              <Text weight="medium" className="wrap-anywhere">
                {p.email}
              </Text>
            </VStack>
            <HStack gap={2} wrap="wrap">
              <ActionButton
                label="Send set-password link"
                action={sendSignInLink.bind(null, id)}
                confirm={{
                  title: "Send a set-password link?",
                  description: `${p.email} receives a link to set a new password. Their current password keeps working until they set a new one. The link expires in 1 hour.`,
                  action: "Send link",
                }}
              />
              {p.active ? (
                <ActionButton
                  label="Switch off"
                  action={setAccountActive.bind(null, id, false)}
                  confirm={{
                    title: `Switch off ${dealer.business_name}?`,
                    description:
                      "The dealer is signed out within the hour and can't sign in or place orders. Their orders and wallet history are kept. You can switch the account back on at any time.",
                    action: "Switch off",
                    destructive: true,
                  }}
                />
              ) : (
                <ActionButton
                  label="Switch on"
                  action={setAccountActive.bind(null, id, true)}
                />
              )}
            </HStack>
          </SettingsSection>
        </VStack>
      )}
    </VStack>
  )
}

async function FundsTab({
  id,
  name,
  balanceCents,
}: {
  id: string
  name: string
  balanceCents: number
}) {
  const supabase = await createClient()
  const { data: orders } = await supabase
    .from("orders")
    .select(
      "number, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at"
    )
    .eq("dealer_id", id)
    .order("created_at", { ascending: false })
    .limit(10)
  return (
    <VStack gap={8}>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          {/* A fresh request id per render: a double submit adds or removes the money once. */}
          <FundsForm
            action={addFunds.bind(null, id)}
            kind="add"
            requestId={crypto.randomUUID()}
            dealerName={name}
          />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <FundsForm
            action={removeFunds.bind(null, id)}
            kind="remove"
            requestId={crypto.randomUUID()}
            dealerName={name}
            balanceCents={balanceCents}
          />
        </div>
      </div>
      <section aria-labelledby="dealer-orders">
        <VStack gap={3}>
          <Heading level={2} id="dealer-orders" className="setup-heading">
            Latest orders
          </Heading>
          {orders?.length ? (
            <OrderList orders={orders} base="/admin/orders" />
          ) : (
            <Card>
              <EmptyState
                title="No orders yet"
                headingLevel={3}
                description="This dealer has not placed an order."
              />
            </Card>
          )}
        </VStack>
      </section>
    </VStack>
  )
}

async function PricesTab({ id }: { id: string }) {
  const supabase = await createClient()
  const [{ data: carriers }, { data: prices }] = await Promise.all([
    supabase
      .from("carriers")
      .select("id, name, default_price_cents, active")
      .order("sort")
      .order("name"),
    supabase
      .from("dealer_prices")
      .select("carrier_id, price_cents")
      .eq("dealer_id", id),
  ])
  const priceOf = new Map(
    (prices ?? []).map((p) => [p.carrier_id, p.price_cents])
  )
  return (
    <VStack as="section" aria-labelledby="prices-heading" gap={4}>
      <VStack gap={1}>
        <Heading level={2} id="prices-heading" className="setup-heading">
          Prices for this dealer
        </Heading>
        <Text type="supporting" as="p">
          Leave a price empty to use the carrier&apos;s default price. Changes
          apply to new orders only.
        </Text>
      </VStack>
      <Card padding={0}>
        <Table>
          <TableHeader>
            <TableRow isHeaderRow>
              <TableHeaderCell className="pl-4">Carrier</TableHeaderCell>
              <TableHeaderCell className="text-right">
                Default price
              </TableHeaderCell>
              <TableHeaderCell className="pr-4">
                Price for this dealer
              </TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(carriers ?? []).map((c) => (
              <TableRow key={c.id} data-carrier={carrierSlug(c.name)}>
                <TableCell className="pl-4 font-medium">
                  <span className="setup-account-name">{c.name}</span>
                  {!c.active && (
                    <Text type="supporting" weight="normal">
                      {" "}
                      Inactive
                    </Text>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <span className="figure text-2xl">
                    {money(c.default_price_cents)}
                  </span>
                </TableCell>
                <TableCell className="pr-4">
                  <PriceRow
                    action={setDealerPrice.bind(null, id, c.id)}
                    carrier={c.name}
                    defaultCents={c.default_price_cents}
                    priceCents={priceOf.get(c.id) ?? null}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      <HStack>
        <MoreLink href="/admin/carriers">Edit default prices</MoreLink>
      </HStack>
    </VStack>
  )
}

async function WalletTab({
  id,
  page,
  base,
}: {
  id: string
  page: number
  base: string
}) {
  const { entries, total } = await getLedgerPage(id, page, 25)
  return entries.length ? (
    <VStack gap={4}>
      <LedgerTable entries={entries} orderBase="/admin/orders" />
      <Pager
        page={page}
        pageSize={25}
        total={total}
        href={(n) => `${base}?tab=wallet${n > 1 ? `&page=${n}` : ""}`}
      />
    </VStack>
  ) : (
    <Card>
      <EmptyState
        title="No wallet activity yet"
        headingLevel={2}
        description="Funds added, order charges and refunds appear here."
      />
    </Card>
  )
}
