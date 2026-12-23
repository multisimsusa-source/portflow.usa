import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Link } from "@astryxdesign/core/Link"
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

import { SearchForm } from "@/components/admin/search-form"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { requireAdmin } from "@/lib/auth"
import { date, money } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Dealers" }

export default async function DealersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  await requireAdmin()
  const q = ((await searchParams).q ?? "").trim()
  const supabase = await createClient()
  const [{ data: dealers }, { data: balances }] = await Promise.all([
    supabase
      .from("dealers")
      .select(
        "profile_id, business_name, phone, created_at, profiles!inner(full_name, email, active)"
      )
      .order("business_name"),
    supabase.from("dealer_balances").select("dealer_id, balance_cents"),
  ])
  const balanceOf = new Map(
    (balances ?? []).map((b) => [b.dealer_id, Number(b.balance_cents)])
  )
  const needle = q.toLowerCase()
  const rows = (dealers ?? []).filter(
    (d) =>
      !needle ||
      [d.business_name, d.profiles.full_name, d.profiles.email, d.phone].some(
        (v) => v.toLowerCase().includes(needle)
      )
  )

  return (
    <VStack gap={6}>
      <PageHeader
        title="Dealers"
        actions={
          <Button
            href="/admin/dealers/new"
            variant="primary"
            icon={<Glyph name="plus" size="sm" />}
            label="New dealer"
          />
        }
      />
      <SearchForm
        label="Search dealers"
        placeholder="Business, name, email or phone"
        defaultValue={q}
      />

      {rows.length ? (
        <Card padding={0}>
          <Table hasHover>
            <TableHeader>
              <TableRow isHeaderRow>
                <TableHeaderCell className="pl-4">Business</TableHeaderCell>
                <TableHeaderCell>Contact</TableHeaderCell>
                <TableHeaderCell className="hidden md:table-cell">
                  Email
                </TableHeaderCell>
                <TableHeaderCell className="text-right">
                  Balance
                </TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="hidden pr-4 lg:table-cell">
                  Since
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((d) => (
                <TableRow key={d.profile_id} className="relative">
                  <TableCell className="pl-4">
                    <Text
                      type="inherit"
                      className="after:absolute after:inset-0"
                    >
                      <Link
                        href={`/admin/dealers/${d.profile_id}`}
                        color="primary"
                        weight="semibold"
                        type="inherit"
                      >
                        {d.business_name}
                      </Link>
                    </Text>
                  </TableCell>
                  <TableCell>{d.profiles.full_name}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {d.profiles.email}
                  </TableCell>
                  <TableCell className="num text-right font-medium">
                    {money(balanceOf.get(d.profile_id) ?? 0)}
                  </TableCell>
                  <TableCell>
                    {d.profiles.active ? (
                      <StatusTag tone="success">Active</StatusTag>
                    ) : (
                      <StatusTag tone="neutral">Switched off</StatusTag>
                    )}
                  </TableCell>
                  <TableCell className="hidden pr-4 text-muted-foreground lg:table-cell">
                    {date(d.created_at)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card>
          <EmptyState
            title={q ? `No dealer matches "${q}"` : "No dealers yet"}
            description={
              q
                ? "Search looks at business, contact name, email and phone. Try part of one."
                : "Approve an access request, or create a dealer yourself. They get an email to set a password."
            }
            actions={
              q ? (
                <Button
                  href="/admin/dealers"
                  variant="secondary"
                  label="Show all dealers"
                />
              ) : (
                <Button
                  href="/admin/requests"
                  variant="secondary"
                  label="Open access requests"
                />
              )
            }
          />
        </Card>
      )}
    </VStack>
  )
}
