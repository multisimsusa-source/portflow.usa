import type { Metadata } from "next"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Grid } from "@astryxdesign/core/Grid"
import { HStack } from "@astryxdesign/core/HStack"
import { Link } from "@astryxdesign/core/Link"
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
} from "@astryxdesign/core/Table"
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden"
import { VStack } from "@astryxdesign/core/VStack"

import { ActionButton } from "@/components/patterns/action-button"
import { CarrierMark } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { moveCarrier } from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"
import { logoUrl } from "@/lib/data/public"
import { money } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export const metadata: Metadata = { title: "Carriers" }

export default async function CarriersPage() {
  await requireAdmin()
  const supabase = await createClient()
  const { data } = await supabase
    .from("carriers")
    .select(
      "id, name, slug, logo_path, default_price_cents, display_price_cents, fulfilment, active"
    )
    .order("sort")
    .order("name")
  const carriers = data ?? []

  return (
    <VStack gap={6}>
      <PageHeader
        title="Carriers"
        description="The order here is the order dealers and website visitors see."
        actions={
          <Button
            href="/admin/carriers/new"
            variant="primary"
            icon={<Glyph name="plus" size="sm" />}
            label="New carrier"
          />
        }
      />
      {carriers.length ? (
        <Card padding={0}>
          <Table>
            <TableHeader>
              <TableRow isHeaderRow>
                <TableHeaderCell className="pl-4">Carrier</TableHeaderCell>
                <TableHeaderCell className="text-right">
                  Dealer price
                </TableHeaderCell>
                <TableHeaderCell className="hidden text-right md:table-cell">
                  Website price
                </TableHeaderCell>
                <TableHeaderCell className="hidden lg:table-cell">
                  Supplied by
                </TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="pr-4 text-right">
                  <VisuallyHidden>Order</VisuallyHidden>
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carriers.map((c, i) => (
                <TableRow key={c.id}>
                  <TableCell className="pl-4">
                    <HStack as="span" gap={3} align="center">
                      <CarrierMark
                        name={c.name}
                        slug={c.slug}
                        logoUrl={logoUrl(c.logo_path)}
                        index={i}
                        size="sm"
                      />
                      <Link
                        href={`/admin/carriers/${c.id}`}
                        color="primary"
                        weight="semibold"
                        type="inherit"
                      >
                        {c.name}
                      </Link>
                    </HStack>
                  </TableCell>
                  <TableCell className="num text-right font-medium">
                    {money(c.default_price_cents)}
                  </TableCell>
                  <TableCell className="num hidden text-right text-muted-foreground md:table-cell">
                    {money(c.display_price_cents)}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {c.fulfilment === "automatic" ? "Supplier" : "Your team"}
                  </TableCell>
                  <TableCell>
                    {c.active ? (
                      <StatusTag tone="success">On</StatusTag>
                    ) : (
                      <StatusTag tone="neutral">Off</StatusTag>
                    )}
                  </TableCell>
                  <TableCell className="pr-4">
                    <HStack hAlign="end">
                      <Grid columns={2} gap={1}>
                        {i > 0 ? (
                          <ActionButton
                            action={moveCarrier.bind(null, c.id, -1)}
                            variant="ghost"
                            icon={<Glyph name="arrowUp" size="sm" />}
                            iconOnly
                            label={`Move ${c.name} up`}
                          />
                        ) : (
                          <VStack />
                        )}
                        {i < carriers.length - 1 && (
                          <ActionButton
                            action={moveCarrier.bind(null, c.id, 1)}
                            variant="ghost"
                            icon={<Glyph name="arrowDown" size="sm" />}
                            iconOnly
                            label={`Move ${c.name} down`}
                          />
                        )}
                      </Grid>
                    </HStack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : (
        <Card>
          <EmptyState
            title="No carriers yet"
            description="Add the first carrier with its price and how numbers are supplied. It stays hidden from dealers and the website until you switch it on."
            actions={
              <Button
                href="/admin/carriers/new"
                variant="primary"
                label="New carrier"
                icon={<Glyph name="plus" size="sm" />}
              />
            }
          />
        </Card>
      )}
    </VStack>
  )
}
