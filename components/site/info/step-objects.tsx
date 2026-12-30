import { HStack } from "@astryxdesign/core/HStack"
import { Text } from "@astryxdesign/core/Text"

import { Glyph, type GlyphName } from "@/components/patterns/glyph"
import { StatusTag } from "@/components/patterns/status-tag"
import { money } from "@/lib/format"
import { cn } from "@/lib/utils"

/*
 * What is on the table at each step of the process: one example order followed from the request
 * to the port. Decorative (the step's own words carry the meaning), so hidden from assistive
 * tech, and labelled as an example. 555-01xx is reserved for fiction.
 */
const quantity = 10
const funds = 50000

export function StepObject({ step, carrier, priceCents, validity }: { step: number; carrier: string; priceCents: number; validity: string }) {
  const total = quantity * priceCents
  const objects = [
    <Sheet key="request" icon="tag" title="Become a dealer">
      <Row label="Business name">Your shop</Row>
      <Row label="Carriers">{carrier}</Row>
      <Row label="Contact">Email or WhatsApp</Row>
    </Sheet>,
    <Sheet key="approved" icon="mail" title="Your PortFlow USA account">
      <Row label="Account">
        <StatusTag tone="success">Active</StatusTag>
      </Row>
      <Row label={`${carrier} price`}>Yours</Row>
      <Row label="Next">Set your password</Row>
    </Sheet>,
    <Sheet key="funds" icon="wallet" title="Wallet">
      <Big label="Funds added">+{money(funds)}</Big>
      <Row label="Balance" isNumber>
        {money(funds)}
      </Row>
    </Sheet>,
    <Sheet key="order" icon="layers" title={carrier}>
      <Row label="Area code" isNumber>
        212
      </Row>
      <Row label="Quantity" isNumber>
        {quantity}
      </Row>
      <Row label="Balance after" isNumber>
        {money(funds - total)}
      </Row>
      <Big label="Total">{money(total)}</Big>
    </Sheet>,
    <Sheet key="line" icon="check" title={`${carrier}, delivered`}>
      <Big label="Phone number" isNumber>
        (212) 555-0147
      </Big>
      <Row label="Account number" isNumber>
        4471 0923
      </Row>
      <Row label="PIN" isNumber>
        8215
      </Row>
    </Sheet>,
    <Sheet key="port" icon="arrowRight" title="At the new carrier">
      <Big label="Port in" isNumber>
        (212) 555-0147
      </Big>
      <Row label="Valid for">{validity}</Row>
    </Sheet>,
  ]
  return (
    <div aria-hidden className="self-end lg:self-center">
      {objects[step]}
    </div>
  )
}

function Sheet({ icon, title, children }: { icon: GlyphName; title: string; children: React.ReactNode }) {
  return (
    <div className="in-hw-object">
      <HStack gap={3} vAlign="center" className="px-5 py-3 lg:px-7 lg:py-5">
        <Glyph name={icon} size="sm" />
        <Text weight="semibold" className="min-w-0 flex-1 truncate">
          {title}
        </Text>
        <Text type="supporting">Example</Text>
      </HStack>
      {children}
    </div>
  )
}

function Row({ label, isNumber = false, children }: { label: string; isNumber?: boolean; children: React.ReactNode }) {
  return (
    <HStack gap={4} justify="between" vAlign="center" className="px-5 py-2.5 lg:px-7 lg:py-4">
      <Text type="supporting">{label}</Text>
      <Text weight="semibold" className={cn("text-right", isNumber && "num")}>
        {children}
      </Text>
    </HStack>
  )
}

function Big({ label, isNumber = false, children }: { label: string; isNumber?: boolean; children: React.ReactNode }) {
  return (
    <div className="px-5 py-3 lg:px-7 lg:py-6">
      <Text type="supporting" className="block">
        {label}
      </Text>
      <Text weight="bold" className={cn("block whitespace-nowrap", isNumber ? "num text-2xl lg:text-3xl" : "figure pt-1 text-4xl lg:text-6xl")}>
        {children}
      </Text>
    </div>
  )
}
