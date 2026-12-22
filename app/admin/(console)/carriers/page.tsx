import type { Metadata } from "next"
import Link from "next/link"
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from "lucide-react"

import { ActionButton } from "@/components/admin/action-button"
import { CarrierMark } from "@/components/patterns/carrier-mark"
import { PageHeader } from "@/components/patterns/page-header"
import { StatusTag } from "@/components/patterns/status-tag"
import { buttonVariants } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
    .select("id, name, slug, logo_path, default_price_cents, display_price_cents, fulfilment, active")
    .order("sort")
    .order("name")
  const carriers = data ?? []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Carriers"
        description="The order here is the order dealers and website visitors see."
        actions={
          <Link href="/admin/carriers/new" className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            New carrier
          </Link>
        }
      />
      {carriers.length ? (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Carrier</TableHead>
                <TableHead className="text-right">Dealer price</TableHead>
                <TableHead className="hidden text-right md:table-cell">Website price</TableHead>
                <TableHead className="hidden lg:table-cell">Supplied by</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">Order</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {carriers.map((c, i) => (
                <TableRow key={c.id}>
                  <TableCell className="pl-4">
                    <Link href={`/admin/carriers/${c.id}`} className="flex items-center gap-3 font-semibold hover:text-primary">
                      <CarrierMark name={c.name} logoUrl={logoUrl(c.logo_path)} index={i} size="sm" />
                      {c.name}
                    </Link>
                  </TableCell>
                  <TableCell className="num text-right font-medium">{money(c.default_price_cents)}</TableCell>
                  <TableCell className="num hidden text-right text-muted-foreground md:table-cell">{money(c.display_price_cents)}</TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">{c.fulfilment === "automatic" ? "Supplier" : "Your team"}</TableCell>
                  <TableCell>{c.active ? <StatusTag tone="success">On</StatusTag> : <StatusTag tone="neutral">Off</StatusTag>}</TableCell>
                  <TableCell className="pr-4">
                    <div className="ml-auto grid w-fit grid-cols-2 gap-1">
                      {i > 0 ? (
                        <ActionButton action={moveCarrier.bind(null, c.id, -1)} variant="ghost" size="icon" label={`Move ${c.name} up`}>
                          <ArrowUpIcon />
                        </ActionButton>
                      ) : (
                        <span />
                      )}
                      {i < carriers.length - 1 && (
                        <ActionButton action={moveCarrier.bind(null, c.id, 1)} variant="ghost" size="icon" label={`Move ${c.name} down`}>
                          <ArrowDownIcon />
                        </ActionButton>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>No carriers yet</EmptyTitle>
            <EmptyDescription>Add the first carrier. It stays hidden until you switch it on.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
