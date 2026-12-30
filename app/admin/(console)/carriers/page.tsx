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
import { CarrierMark, CarrierName } from "@/components/patterns/carrier-mark"
import { Glyph } from "@/components/patterns/glyph"
import { PageHeader } from "@/components/patterns/page-header"
import { ActiveTag } from "@/components/patterns/status-tag"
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
        description="Dealers and website visitors see carriers in this order."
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
          <Table hasHover className="setup-lineup">
            <TableHeader>
              <TableRow isHeaderRow>
                <TableHeaderCell className="pl-4">Carrier</TableHeaderCell>
                <TableHeaderCell className="text-right">
                  Default price
                </TableHeaderCell>
                <TableHeaderCell className="hidden text-right md:table-cell">
                  Website price
                </TableHeaderCell>
                <TableHeaderCell className="hidden lg:table-cell">
                  Fulfilment
                </TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell className="pr-4 text-right">
                  <VisuallyHidden>Order</VisuallyHidden>
                </TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carriers.map((c, i) => (
                <TableRow
                  key={c.id}
                  className="relative"
                  data-carrier={c.slug}
                  data-off={!c.active || undefined}
                >
                  <TableCell className="pl-4">
                    <HStack as="span" gap={3} align="center">
                      <CarrierMark
                        name={c.name}
                        slug={c.slug}
                        logoUrl={logoUrl(c.logo_path)}
                        index={i}
                        size="lg"
                        className="setup-lineup-logo"
                      />
                      <Link
                        href={`/admin/carriers/${c.id}`}
                        color="primary"
                        weight="semibold"
                        type="inherit"
                        className="setup-lineup-name after:absolute after:inset-0"
                      >
                        <CarrierName name={c.name} />
                      </Link>
                    </HStack>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="figure setup-lineup-price">
                      {money(c.default_price_cents)}
                    </span>
                  </TableCell>
                  <TableCell className="num hidden text-right text-muted-foreground md:table-cell">
                    {money(c.display_price_cents)}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {c.fulfilment === "automatic" ? "Automatic" : "By hand"}
                  </TableCell>
                  <TableCell>
                    <ActiveTag isActive={c.active} />
                  </TableCell>
                  {/* Sits above the row link's overlay so the move buttons stay clickable. */}
                  <TableCell className="relative z-10 pr-4">
                    <HStack hAlign="end">
                      <Grid columns={2} gap={1} className="setup-moves">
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
            description="Add a carrier with its prices and fulfilment. New carriers stay hidden until you switch them on."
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
