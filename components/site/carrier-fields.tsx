import Link from "next/link"
import { ArrowRightIcon, MapPinIcon } from "lucide-react"

import { CarrierMark, mapField } from "@/components/patterns/carrier-mark"
import { logoUrl, type PublicCarrier } from "@/lib/data/public"
import { money, plural } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Carriers laid edge to edge like regions on a map: each a full colour field with its
 * display price and the facts a dealer compares. Rows always fill; there are no empty cells.
 */
export function CarrierFields({ carriers }: { carriers: PublicCarrier[] }) {
  if (!carriers.length) {
    return (
      <div className="rounded-lg border bg-card px-6 py-10 text-center">
        <p className="font-semibold">The carrier list is being updated.</p>
        <p className="mt-1 text-sm text-muted-foreground">Message us for the carriers available today.</p>
      </div>
    )
  }

  return (
    <ul className="flex flex-wrap gap-[3px] overflow-hidden rounded-lg">
      {carriers.map((carrier, index) => (
        <li key={carrier.id} className={cn("flex min-w-[16rem] grow basis-[16rem] flex-col", mapField(index))}>
          <Link
            href={`/carriers/${carrier.slug}`}
            className="group flex h-full flex-col gap-6 p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="flex items-center gap-3">
              <CarrierMark name={carrier.name} logoUrl={logoUrl(carrier.logo_path)} index={index} className="ring-1 ring-current/15" />
              <h3 className="type-title text-lg">{carrier.name}</h3>
            </div>

            <p className="flex items-baseline gap-1.5">
              <span className="type-title text-[2.5rem] leading-none tabular-nums">{money(carrier.display_price_cents)}</span>
              <span className="text-sm opacity-80">per number</span>
            </p>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Fact label="Line">{carrier.line_type}</Fact>
              <Fact label="Valid for">{plural(carrier.validity_days, "day")}</Fact>
              <Fact label="Delivery" wide>
                {carrier.delivery_time}
              </Fact>
            </dl>

            <div className="mt-auto flex items-center justify-between gap-3 border-t border-current/15 pt-4 text-sm font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="size-4" aria-hidden />
                You choose the area code
              </span>
              <ArrowRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-0.5", wide && "col-span-2")}>
      <dt className="text-xs opacity-75">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  )
}
