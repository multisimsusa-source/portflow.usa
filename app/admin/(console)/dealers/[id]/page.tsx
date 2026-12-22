import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import { ActionButton } from "@/components/admin/action-button"
import { DealerForm } from "@/components/admin/dealer-form"
import { FundsForm } from "@/components/admin/funds-forms"
import { PriceRow } from "@/components/admin/price-row"
import { FormAlert } from "@/components/patterns/form-alert"
import { LedgerTable } from "@/components/patterns/ledger-table"
import { Pager, pageOf } from "@/components/patterns/pager"
import { StatusTag } from "@/components/patterns/status-tag"
import { OrderList } from "@/components/portal/order-list"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { addFunds, removeFunds, sendSignInLink, setAccountActive, setDealerPrice, updateDealer } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { getLedgerPage } from "@/lib/data/ledger"
import { date, money } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Dealer" }

const tabs = [
  { id: "funds", label: "Funds and orders" },
  { id: "prices", label: "Prices" },
  { id: "wallet", label: "Wallet history" },
  { id: "details", label: "Details" },
] as const
type Tab = (typeof tabs)[number]["id"]

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string; page?: string; created?: string }> }

export default async function DealerPage({ params, searchParams }: Props) {
  await requireAdmin()
  const [{ id }, sp] = await Promise.all([params, searchParams])
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound()
  const tab: Tab = tabs.some((t) => t.id === sp.tab) ? (sp.tab as Tab) : "funds"

  const supabase = await createClient()
  const [{ data: dealer }, { data: balance }] = await Promise.all([
    supabase.from("dealers").select("profile_id, business_name, phone, note, created_at, profiles!inner(full_name, email, active)").eq("profile_id", id).maybeSingle(),
    supabase.rpc("dealer_balance", { p_dealer_id: id }),
  ])
  if (!dealer) notFound()
  const p = dealer.profiles
  const base = `/admin/dealers/${id}`

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/dealers" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        Dealers
      </Link>

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="type-page-title">{dealer.business_name}</h1>
            {p.active ? <StatusTag tone="success">Active</StatusTag> : <StatusTag tone="neutral">Switched off</StatusTag>}
          </div>
          <p className="text-sm text-muted-foreground">
            {p.full_name}, {p.email}
            {dealer.phone && `, ${dealer.phone}`}. Dealer since {date(dealer.created_at)}.
          </p>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <span className="text-sm text-muted-foreground">Balance</span>
          <span className="num text-2xl font-semibold">{money(Number(balance ?? 0))}</span>
        </div>
      </div>

      {sp.created && <FormAlert tone="success">Dealer created. A set-password email is on its way to {p.email}.</FormAlert>}

      <nav aria-label="Dealer sections" className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 md:mx-0 md:px-0">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.id === "funds" ? base : `${base}?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className="-mb-px shrink-0 border-b-2 border-transparent px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:text-foreground"
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "funds" && <FundsTab id={id} />}
      {tab === "prices" && <PricesTab id={id} />}
      {tab === "wallet" && <WalletTab id={id} page={pageOf(sp.page)} base={base} />}
      {tab === "details" && (
        <div className="flex flex-col gap-10">
          <DealerForm
            action={updateDealer.bind(null, id)}
            submitLabel="Save details"
            values={{ full_name: p.full_name, business_name: dealer.business_name, phone: dealer.phone, note: dealer.note }}
          />
          <section aria-labelledby="access" className="flex flex-col gap-4 border-t pt-8">
            <h2 id="access" className="type-title text-lg">
              Sign-in
            </h2>
            <p className="max-w-[65ch] text-sm text-muted-foreground">
              Sign-in email: <span className="font-medium text-foreground">{p.email}</span>. To change it, switch this account off and create a new one.
            </p>
            <div className="flex flex-wrap gap-2">
              <ActionButton
                action={sendSignInLink.bind(null, id)}
                confirm={{ title: "Send a set-password link?", description: `${p.email} gets a link, valid for one hour, to set a new password.`, action: "Send link" }}
              >
                Send set-password link
              </ActionButton>
              {p.active ? (
                <ActionButton
                  action={setAccountActive.bind(null, id, false)}
                  confirm={{
                    title: `Switch off ${dealer.business_name}?`,
                    description: "They can no longer sign in or place orders. Their orders and wallet stay as they are, and you can switch them back on.",
                    action: "Switch off",
                    destructive: true,
                  }}
                >
                  Switch off account
                </ActionButton>
              ) : (
                <ActionButton action={setAccountActive.bind(null, id, true)}>Switch account back on</ActionButton>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

async function FundsTab({ id }: { id: string }) {
  const supabase = await createClient()
  const { data: orders } = await supabase
    .from("orders")
    .select("number, carrier_name, zip, area_code, quantity, delivered_count, refunded_count, total_cents, status, created_at")
    .eq("dealer_id", id)
    .order("created_at", { ascending: false })
    .limit(10)
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 lg:grid-cols-2">
        <FundsForm action={addFunds.bind(null, id)} kind="add" />
        <FundsForm action={removeFunds.bind(null, id)} kind="remove" />
      </div>
      <section aria-labelledby="dealer-orders" className="flex flex-col gap-3">
        <h2 id="dealer-orders" className="type-title text-lg">
          Latest orders
        </h2>
        {orders?.length ? <OrderList orders={orders} base="/admin/orders" /> : <p className="text-sm text-muted-foreground">No orders yet.</p>}
      </section>
    </div>
  )
}

async function PricesTab({ id }: { id: string }) {
  const supabase = await createClient()
  const [{ data: carriers }, { data: prices }] = await Promise.all([
    supabase.from("carriers").select("id, name, default_price_cents, active").order("sort").order("name"),
    supabase.from("dealer_prices").select("carrier_id, price_cents").eq("dealer_id", id),
  ])
  const priceOf = new Map((prices ?? []).map((p) => [p.carrier_id, p.price_cents]))
  return (
    <div className="flex flex-col gap-3">
      <p className="max-w-[65ch] text-sm text-muted-foreground">
        Leave a price empty to use the carrier&apos;s default. Changes apply to new orders only.
      </p>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Carrier</TableHead>
              <TableHead className="text-right">Default</TableHead>
              <TableHead className="pr-4">This dealer pays</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(carriers ?? []).map((c) => (
              <TableRow key={c.id}>
                <TableCell className="pl-4 font-medium">
                  {c.name}
                  {!c.active && <span className="ml-2 text-xs font-normal text-muted-foreground">(off)</span>}
                </TableCell>
                <TableCell className="num text-right text-muted-foreground">{money(c.default_price_cents)}</TableCell>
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
      </div>
      <Link href="/admin/carriers" className={buttonVariants({ variant: "link", className: "self-start px-0" })}>
        Change default prices on Carriers
      </Link>
    </div>
  )
}

async function WalletTab({ id, page, base }: { id: string; page: number; base: string }) {
  const { entries, total } = await getLedgerPage(id, page, 25)
  return entries.length ? (
    <div className="flex flex-col gap-4">
      <LedgerTable entries={entries} orderBase="/admin/orders" />
      <Pager page={page} pageSize={25} total={total} href={(n) => `${base}?tab=wallet${n > 1 ? `&page=${n}` : ""}`} />
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">No wallet activity yet.</p>
  )
}
