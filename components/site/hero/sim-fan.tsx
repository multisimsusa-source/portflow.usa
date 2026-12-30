import { CarrierMark } from "@/components/patterns/carrier-mark"
import { SimChip } from "@/components/site/hero/sim-chip"
import { Tilt } from "@/components/site/hero/tilt"

export type FanCarrier = { slug: string; name: string; logoUrl: string | null }

/** Real US area codes, printed on the cards the way they are on the tiles of the sea below them. */
const codes = ["305", "212", "713", "415"]
const edges = [1, 2, 3, 4, 5]

/**
 * Up to four SIM cards in their carriers' own colours, held in a fan between the headline and the
 * sea. They turn with the mouse, and scatter past the reader as the page moves on (home-hero.css).
 * Decoration: the carriers themselves are listed right below.
 */
export function SimFan({ carriers }: { carriers: FanCarrier[] }) {
  const shown = carriers.slice(0, codes.length)
  if (!shown.length) return null
  return (
    <div aria-hidden className="hh-fan">
      <Tilt area=".hh-stage" max={9} className="size-full">
        {shown.map((carrier, i) => (
          <div
            key={carrier.slug}
            data-carrier={carrier.slug}
            className="hh-fan-card"
            style={{ "--p": i - (shown.length - 1) / 2, "--i": i } as React.CSSProperties}
          >
            <div className="hh-fan-sim">
              {edges.map((n) => (
                <span key={n} className="hh-fan-edge" style={{ "--n": n } as React.CSSProperties} />
              ))}
              <div className="hh-fan-face">
                <CarrierMark name={carrier.name} slug={carrier.slug} logoUrl={carrier.logoUrl} index={i} size="lg" className="hh-fan-logo rounded-xl border-0" />
                <SimChip className="hh-fan-contact" />
                <span className="figure hh-fan-code">{codes[i]}</span>
              </div>
            </div>
          </div>
        ))}
      </Tilt>
    </div>
  )
}
