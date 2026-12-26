import { Card } from "@astryxdesign/core/Card"
import { List } from "@astryxdesign/core/List"

import { cn } from "@/lib/utils"

/**
 * Rows in a card (the phone form of every table, and short lists like "Your prices"). The card
 * keeps its usual 20px side inset so row text lines up with every other card's content, and the
 * rows bleed to its edges so hover and dividers run full width. Rows carry their own vertical
 * padding, so the card adds only a hairline of it at the top and bottom.
 */
export function ListCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <Card className={cn("py-1", className)}>
      <List hasDividers edge="bleed">
        {children}
      </List>
    </Card>
  )
}
