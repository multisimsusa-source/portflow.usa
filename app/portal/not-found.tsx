import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"

/** An order number that isn't this dealer's (or doesn't exist), or a mistyped portal address. */
export default function PortalNotFound() {
  return (
    <Card>
      <EmptyState
        title="Not found"
        headingLevel={1}
        description="There is no order or page at this address in your portal. Check the order number, or find it in your orders."
        actions={
          <>
            <Button label="Your orders" variant="primary" href="/portal/orders" />
            <Button label="Portal home" href="/portal" />
          </>
        }
      />
    </Card>
  )
}
