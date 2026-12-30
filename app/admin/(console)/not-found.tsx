import { Button } from "@astryxdesign/core/Button"

import { Lost } from "@/components/admin/setup/lost"

/** A record that doesn't exist (an old link, a mistyped order number), inside the console frame. */
export default function ConsoleNotFound() {
  return (
    <Lost
      title="We couldn't find that"
      description="The link may be old, or the record was removed. Search the list it belongs to."
      actions={
        <>
          <Button variant="secondary" label="Orders" href="/admin/orders" />
          <Button variant="secondary" label="Dealers" href="/admin/dealers" />
          <Button variant="secondary" label="Queue" href="/admin/queue" />
        </>
      }
    />
  )
}
