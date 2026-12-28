"use client"

import { useState, useSyncExternalStore } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { Collapsible } from "@astryxdesign/core/Collapsible"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { List, ListItem } from "@astryxdesign/core/List"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { FormAlert } from "@/components/patterns/form-alert"
import { Stat, StatGrid } from "@/components/patterns/stat"
import { LineStatusTag } from "@/components/patterns/status-tag"
import { useLoadSignal } from "@/components/patterns/top-load-bar"
import { ValueChange } from "@/components/patterns/value-change"
import { MoreLink } from "@/components/site/more-link"
import { money } from "@/lib/format"

const tokens = [
  "--duration-fast-min",
  "--duration-fast",
  "--duration-medium-min",
  "--duration-medium-max",
  "--duration-slow-max",
  "--duration-exit",
  "--ease-standard",
  "--ease-entrance",
  "--ease-exit",
]

const noSubscribe = () => () => {}
const readTokens = () => {
  const style = getComputedStyle(document.querySelector("[data-astryx-theme]") ?? document.documentElement)
  return tokens.map((t) => style.getPropertyValue(t).trim()).join("|")
}

/** Every kind of motion Portflow uses, live, with the class or part that makes it. See DESIGN.md, Motion. */
export function MotionCheck() {
  const [alerts, setAlerts] = useState(0)
  const [balance, setBalance] = useState(48_250)
  const [delivered, setDelivered] = useState(3)
  const [lines, setLines] = useState<{ id: number; fresh: boolean }[]>([{ id: 1, fresh: false }])
  const [washed, setWashed] = useState(0)

  // The tokens as this theme resolves them (tempo 0.9, crisp), read once in the browser.
  const values = useSyncExternalStore(noSubscribe, readTokens, () => "").split("|")

  return (
    <Card>
      <VStack gap={8}>
        <VStack gap={1}>
          <Heading level={2}>Motion</Heading>
          <Text type="supporting" as="p">
            Motion says what changed and where; when in doubt it is left out. Only transform and opacity travel, every duration
            and curve is an Astryx token, and Reduce Motion is honoured (turn it on in the OS to compare). Demo values throughout.
          </Text>
        </VStack>

        <LoadBarDemo />

        <VStack gap={3}>
          <Heading level={3}>Tokens (theme motion: tempo 0.9, crisp)</Heading>
          <Grid columns={{ minWidth: 300, max: 3 }} gap={2}>
            {tokens.map((t) => (
              <HStack key={t} gap={3} justify="between" className="rounded-md border px-3 py-2">
                <Text size="sm" className="num">
                  {t}
                </Text>
                <Text type="supporting" className="num">
                  {values[tokens.indexOf(t)] || "-"}
                </Text>
              </HStack>
            ))}
          </Grid>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Enter: something that appears after load (.motion-enter)</Heading>
          <Text type="supporting" as="p">
            Rises 8px and fades in on --duration-medium-min, --ease-entrance. FormAlert, FormSuccess, field errors, the fill
            screen&apos;s problem list, the live tag, the &quot;Live updates paused&quot; banner.
          </Text>
          <HStack gap={2}>
            <Button variant="secondary" label="Show an alert" onClick={() => setAlerts((n) => n + 1)} />
            <Button variant="ghost" label="Clear" onClick={() => setAlerts(0)} isDisabled={!alerts} />
          </HStack>
          {alerts > 0 && <FormAlert key={alerts}>The account could not be created. Try again.</FormAlert>}
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Value change: a figure that changes while you look (ValueChange)</Heading>
          <Text type="supporting" as="p">
            The new figure slides a quarter of a line in from the side it came from: up when it grew, down when it shrank. Used by
            Stat for numbers, the balance, and the waiting counts in both navs. Never on figures that follow typing (the order
            total).
          </Text>
          <StatGrid columns={2}>
            <Stat label="Delivered" value={delivered} of={8} />
            <Stat label="Balance" value={<Text type="inherit" className="num"><ValueChange value={balance}>{money(balance)}</ValueChange></Text>} />
          </StatGrid>
          <HStack gap={2} wrap="wrap">
            <Button variant="secondary" label="Deliver one" onClick={() => setDelivered((n) => Math.min(8, n + 1))} />
            <Button variant="secondary" label="Refund one" onClick={() => setDelivered((n) => Math.max(0, n - 1))} />
            <Button variant="secondary" label="Add funds" onClick={() => setBalance((n) => n + 10_000)} />
            <Button variant="secondary" label="Place an order" onClick={() => setBalance((n) => n - 4_500)} />
          </HStack>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Arrive and wash: live lists (.motion-arrive, .motion-wash)</Heading>
          <Text type="supporting" as="p">
            A new row (an order joining the queue) rises in and washes tangerine-soft; a line filled in place only washes. The wash
            is colour, so it stays under Reduce Motion.
          </Text>
          <Card padding={0}>
            <List hasDividers>
              {lines.map((l) => (
                <ListItem
                  key={l.id}
                  className={l.fresh ? "motion-arrive" : undefined}
                  label={
                    <Text className="num">
                      PF-{1040 + l.id}
                    </Text>
                  }
                  endContent={<LineStatusTag status="waiting" />}
                />
              ))}
              <ListItem
                key={`washed-${washed}`}
                className={washed ? "motion-wash" : undefined}
                label={<Text className="num">(212) 555-0147</Text>}
                endContent={<LineStatusTag status={washed ? "delivered" : "waiting"} />}
              />
            </List>
          </Card>
          <HStack gap={2}>
            <Button variant="secondary" label="Queue an order" onClick={() => setLines((ls) => [...ls, { id: ls.length + 1, fresh: true }])} />
            <Button variant="secondary" label="Fill the line" onClick={() => setWashed((n) => n + 1)} />
          </HStack>
        </VStack>

        <Grid columns={{ minWidth: 280, max: 2 }} gap={6}>
          <VStack gap={3}>
            <Heading level={3}>Size change: Astryx Collapsible</Heading>
            <Text type="supporting" as="p">
              FAQ answers and the phone filters fold open with Astryx&apos;s own height motion. Menus, drawers, dialogs, popovers
              and toasts also keep Astryx&apos;s motion, opening from their trigger.
            </Text>
            <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold">How fast are numbers delivered?</Text>}>
              <Text as="p" color="secondary" className="pb-2">
                Demo answer. Most orders fill within minutes; anything that can&apos;t be delivered is refunded to the wallet.
              </Text>
            </Collapsible>
          </VStack>
          <VStack gap={3}>
            <Heading level={3}>Hover: colour, plus one nudge</Heading>
            <Text type="supporting" as="p">
              Hover changes colour on --duration-fast-min (Tailwind&apos;s transition-colors reads the token). The only hover that
              travels is a trailing arrow, 2px, and not under Reduce Motion. Rows, nav items and chart bars only change colour.
            </Text>
            <MoreLink href="#motion">The full process</MoreLink>
          </VStack>
        </Grid>

        <VStack gap={2}>
          <Heading level={3}>Never animates</Heading>
          <Text type="supporting" as="p">
            Route changes inside the portal and console, nav item and table row hover beyond colour, anything typed (totals, hints,
            the ready count), keyboard actions, and figures on first load. Page entrances, scroll reveals and smooth scrolling (SiteMotion
            with GSAP, and Lenis) are for the website and sign-in screens only.
          </Text>
        </VStack>
      </VStack>
    </Card>
  )
}

/**
 * TopLoadBar (components/patterns/top-load-bar.tsx): runs the bar for two seconds, as a page
 * load or an action would. Links start it on their own; actions call useLoadSignal(pending).
 */
function LoadBarDemo() {
  const [running, setRunning] = useState(false)
  useLoadSignal(running)
  return (
    <VStack gap={3}>
      <Heading level={3}>Top load bar</Heading>
      <Text type="supporting" as="p">
        3px of emerald across the top of the window while a page loads or an action runs. It
        waits 150ms, so instant pages never flash it, creeps towards the end, then runs out and
        fades. Under Reduce Motion it shows full width and fades.
      </Text>
      <HStack>
        <Button
          variant="secondary"
          label={running ? "Loading" : "Run the load bar"}
          isDisabled={running}
          onClick={() => {
            setRunning(true)
            setTimeout(() => setRunning(false), 2000)
          }}
        />
      </HStack>
    </VStack>
  )
}
