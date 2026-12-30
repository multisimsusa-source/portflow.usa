import { Text } from "@astryxdesign/core/Text"

export type OrderStep = {
  label: string
  /** When it happened, or how far it has come. */
  detail: React.ReactNode
  /** done: behind us. now: waiting on it (tangerine). next: not reached. */
  state: "done" | "now" | "next"
}

/** What has happened to an order, top to bottom, on a rail lit as far as it has come. */
export function OrderSteps({ steps }: { steps: OrderStep[] }) {
  return (
    <ol className="ops-steps">
      {steps.map((s) => (
        <li key={s.label} data-state={s.state} aria-current={s.state === "now" ? "step" : undefined}>
          <Text as="p" display="block" weight="semibold" size="lg" color={s.state === "next" ? "secondary" : "primary"}>
            {s.label}
          </Text>
          <Text as="p" display="block" color={s.state === "now" ? "inherit" : "secondary"} className={s.state === "now" ? "text-live-ink" : undefined}>
            {s.detail}
          </Text>
        </li>
      ))}
    </ol>
  )
}
