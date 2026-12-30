import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import { ListItem } from "@astryxdesign/core/List"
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
import { Face } from "@/components/admin/setup/face"
import { ListCard } from "@/components/patterns/list-card"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { ActiveTag } from "@/components/patterns/status-tag"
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

  // The fullest wallet in the list sets the length of every balance bar.
  const most = Math.max(1, ...rows.map((d) => balanceOf.get(d.profile_id) ?? 0))

  return (
    <VStack gap={6}>
      <PageHeader
        title="Dealers"
        description={
          dealers?.length
            ? `${dealers.length} ${dealers.length === 1 ? "dealer" : "dealers"}, ${dealers.filter((d) => d.profiles.active).length} active.`
            : undefined
        }
        actions={
          <Button
            href="/admin/dealers/new"
            variant="primary"
            icon={<Glyph name="plus" size="sm" />}
            label="New dealer"
          />
        }
      />
      <div className="setup-search">
        <SearchForm
          label="Search dealers"
          placeholder="Business, name, email or phone"
          defaultValue={q}
        />
      </div>

      {rows.length ? (
        <>
          <ListCard className="md:hidden">
            {rows.map((d) => (
              <ListItem
                key={d.profile_id}
                href={`/admin/dealers/${d.profile_id}`}
                startContent={<Face name={d.business_name} />}
                label={
                  <HStack gap={3} justify="between" align="center">
                    <Text weight="semibold" maxLines={1}>
                      {d.business_name}
                    </Text>
                    <Text weight="bold" className="figure shrink-0 text-lg">
                      {money(balanceOf.get(d.profile_id) ?? 0)}
                    </Text>
                  </HStack>
                }
                description={
                  <HStack gap={3} justify="between" align="center">
                    <Text type="supporting" maxLines={1}>
                      {d.profiles.full_name}
                    </Text>
                    <ActiveTag isActive={d.profiles.active} />
                  </HStack>
                }
              />
            ))}
          </ListCard>
          <Card padding={0} className="hidden md:block">
            <Table hasHover className="setup-accounts">
              <TableHeader>
                <TableRow isHeaderRow>
                  <TableHeaderCell className="pl-4">Business</TableHeaderCell>
                  <TableHeaderCell>Contact</TableHeaderCell>
                  <TableHeaderCell className="hidden lg:table-cell">
                    Email
                  </TableHeaderCell>
                  <TableHeaderCell className="text-right">
                    Balance
                  </TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell className="hidden pr-4 lg:table-cell">
                    Added
                  </TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((d) => (
                  <TableRow key={d.profile_id} className="relative">
                    <TableCell className="pl-4">
                      <HStack as="span" gap={4} align="center">
                        <Face name={d.business_name} />
                        <Text
                          type="inherit"
                          maxLines={1}
                          className="setup-account-name max-w-72"
                        >
                          {/* The link's own overlay covers the row, so a click anywhere opens the dealer. */}
                          <Link
                            href={`/admin/dealers/${d.profile_id}`}
                            color="primary"
                            weight="semibold"
                            type="inherit"
                            className="after:absolute after:inset-0"
                          >
                            {d.business_name}
                          </Link>
                        </Text>
                      </HStack>
                    </TableCell>
                    {/* One line per row: names and emails truncate (the full text in a tooltip);
                        the balance and the date never wrap. */}
                    <TableCell className="whitespace-nowrap">
                      {d.profiles.full_name}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      <Text
                        type="inherit"
                        color="inherit"
                        maxLines={1}
                        className="max-w-64 xl:max-w-80"
                      >
                        {d.profiles.email}
                      </Text>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <span className="figure text-xl">
                        {money(balanceOf.get(d.profile_id) ?? 0)}
                      </span>
                      <span
                        aria-hidden
                        className="meter mt-1.5 ml-auto block w-28"
                        style={
                          {
                            "--part":
                              Math.max(0, balanceOf.get(d.profile_id) ?? 0) /
                              most,
                          } as React.CSSProperties
                        }
                      >
                        <span />
                      </span>
                    </TableCell>
                    <TableCell>
                      <ActiveTag isActive={d.profiles.active} />
                    </TableCell>
                    <TableCell className="hidden pr-4 whitespace-nowrap text-muted-foreground lg:table-cell">
                      {date(d.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      ) : (
        <Card>
          <EmptyState
            title={q ? `No dealers match "${q}"` : "No dealers yet"}
            description={
              q
                ? "Search covers business name, contact name, email and phone."
                : "Approve an access request or add a dealer. Each new dealer gets an email to set a password."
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
