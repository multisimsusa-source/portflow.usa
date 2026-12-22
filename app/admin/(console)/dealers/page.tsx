import type { Metadata } from "next"
import Link from "next/link"
import { PlusIcon, SearchIcon } from "lucide-react"

import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { Button, buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { requireAdmin } from "@/lib/auth"
import { date, money } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Dealers" }

export default async function DealersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin()
  const q = ((await searchParams).q ?? "").trim()
  const supabase = await createClient()
  const [{ data: dealers }, { data: balances }] = await Promise.all([
    supabase
      .from("dealers")
      .select("profile_id, business_name, phone, created_at, profiles!inner(full_name, email, active)")
      .order("business_name"),
    supabase.from("dealer_balances").select("dealer_id, balance_cents"),
  ])
  const balanceOf = new Map((balances ?? []).map((b) => [b.dealer_id, Number(b.balance_cents)]))
  const needle = q.toLowerCase()
  const rows = (dealers ?? []).filter(
    (d) => !needle || [d.business_name, d.profiles.full_name, d.profiles.email, d.phone].some((v) => v.toLowerCase().includes(needle))
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dealers"
        actions={
          <Link href="/admin/dealers/new" className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            New dealer
          </Link>
        }
      />
      <form role="search" className="flex max-w-md gap-2">
        <label htmlFor="q" className="sr-only">
          Search dealers
        </label>
        <Input id="q" name="q" defaultValue={q} placeholder="Business, name, email or phone" />
        <Button type="submit" variant="outline" size="icon" aria-label="Search">
          <SearchIcon />
        </Button>
      </form>

      {rows.length ? (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Business</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden pr-4 lg:table-cell">Since</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((d) => (
                <TableRow key={d.profile_id} className="relative">
                  <TableCell className="pl-4 font-semibold">
                    <Link href={`/admin/dealers/${d.profile_id}`} className="after:absolute after:inset-0 hover:text-primary">
                      {d.business_name}
                    </Link>
                  </TableCell>
                  <TableCell>{d.profiles.full_name}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{d.profiles.email}</TableCell>
                  <TableCell className="num text-right font-medium">{money(balanceOf.get(d.profile_id) ?? 0)}</TableCell>
                  <TableCell>{d.profiles.active ? <StatusTag tone="success">Active</StatusTag> : <StatusTag tone="neutral">Switched off</StatusTag>}</TableCell>
                  <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">{date(d.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty className="rounded-lg border bg-card">
          <EmptyHeader>
            <EmptyTitle>{q ? `No dealer matches "${q}"` : "No dealers yet"}</EmptyTitle>
            <EmptyDescription>Approve an access request or create a dealer yourself.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
