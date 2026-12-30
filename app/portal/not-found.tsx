import { Button } from "@astryxdesign/core/Button"

import { PortalNotice } from "@/components/portal/portal-notice"

/** An order number that isn't this dealer's (or doesn't exist), or a mistyped portal address. */
export default function PortalNotFound() {
  return (
    <PortalNotice
      title="Not found"
      headingLevel={1}
      description="There is no order or page at this address in your portal. Check the order number, or find it in your orders."
      actions={
        <>
          <Button label="Your orders" variant="primary" size="lg" href="/portal/orders" />
          <Button label="Portal home" size="lg" href="/portal" />
        </>
      }
    />
  )
}
