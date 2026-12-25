"use client"

import { Banner } from "@astryxdesign/core/Banner"
import { Button } from "@astryxdesign/core/Button"
import { Card } from "@astryxdesign/core/Card"
import { EmptyState } from "@astryxdesign/core/EmptyState"
import { Grid } from "@astryxdesign/core/Grid"
import { Heading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import { Skeleton } from "@astryxdesign/core/Skeleton"
import { Text } from "@astryxdesign/core/Text"
import { VStack } from "@astryxdesign/core/VStack"

import { ActionButton } from "@/components/patterns/action-button"
import { ConfirmForm } from "@/components/patterns/confirm-form"
import { CopyButton } from "@/components/patterns/copy-button"
import { TextField } from "@/components/patterns/fields"
import { FormAlert } from "@/components/patterns/form-alert"
import { useNotify } from "@/components/patterns/notify"
import { SubmitButton } from "@/components/patterns/submit-button"
import { GENERIC_ERROR, errorMessage } from "@/lib/errors"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Every way Portflow tells someone what happened, live. See DESIGN.md, Feedback. */
export function FeedbackCheck() {
  const notify = useNotify()
  return (
    <Card>
      <VStack gap={8}>
        <VStack gap={1}>
          <Heading level={2}>Feedback</Heading>
          <Text type="supporting" as="p">
            Where a message goes depends on what the person has to do next. Demo copy throughout.
          </Text>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Toast: the result of an action</Heading>
          <Text type="supporting" as="p">
            useNotify() in components/patterns/notify.tsx. Success and info leave after 5 seconds; errors and warnings stay until closed.
            A warning is an action that worked with a part that didn&apos;t. Same id replaces the toast in place. Never for a field problem, never with a PIN or account number.
          </Text>
          <HStack gap={2} wrap="wrap">
            <Button variant="secondary" label="Success" onClick={() => notify.success("Settings saved.")} />
            <Button
              variant="secondary"
              label="Info with action"
              onClick={() =>
                notify.info("A new order is waiting in the queue.", { id: "demo-arrived", action: { label: "Open queue", href: "#" } })
              }
            />
            <Button variant="secondary" label="Error" onClick={() => notify.error("The link could not be sent. Try again.")} />
            <Button
              variant="secondary"
              label="Warning"
              onClick={() =>
                notify.warning("Request approved and the account was created, but the invite email couldn't be sent.")
              }
            />
            <CopyButton text="2125550147" label="Copy (demo)" done="Copied 1 phone number" size="md" />
          </HStack>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Under a field: what to fix</Heading>
          <Grid columns={{ minWidth: 240, max: 2 }} gap={4}>
            <TextField name="demo_amount" label="Amount in dollars" mono defaultValue="12.5.0" error="Enter an amount in dollars, for example 12.50." />
            <TextField name="demo_reason" label="Reason" error="Write a short reason. The dealer sees it next to each refunded line." />
          </Grid>
          <Text type="supporting" as="p">
            After a submit, focus moves to the first field in error (useFocusFirstError).
          </Text>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Above a form: the submit failed as a whole</Heading>
          <FormAlert>The account could not be created. Try again.</FormAlert>
          <FormAlert tone="warning" title="Some lines were just filled by someone else">
            Nothing was refunded. Check the order and try again.
          </FormAlert>
          <Text type="supporting" as="p">
            After a submit, FormAlert takes focus (isFocusOnMount), so a keyboard user starts from it. Unknown errors read: {GENERIC_ERROR} Example
            of a mapped key: {errorMessage({ message: "more_than_balance" })}
          </Text>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Page banner: a state that lasts</Heading>
          <Banner
            status="warning"
            title="Live updates paused"
            description="New orders and the waiting count stop updating until the connection is back."
            endContent={<Button size="sm" variant="secondary" label="Reload" />}
            collapsible={false}
          />
          <Banner
            status="warning"
            title="This account is switched off"
            description="The dealer can't sign in or place orders. Their orders and wallet history are kept."
            endContent={<Button size="sm" variant="secondary" label="Switch on" />}
            collapsible={false}
          />
          <Banner
            status="info"
            title="The supplier is filling this order"
            description="It moves to the queue if the supplier does not deliver before the timeout."
            collapsible={false}
          />
          <Banner status="success" title="Nothing left to fill" description="All lines are delivered or refunded." collapsible={false} />
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Confirmation: money and changes that can&apos;t be undone</Heading>
          <Text type="supporting" as="p">
            AlertDialog with the consequence spelled out and the action named for what it does. ActionButton for one-click actions,
            ConfirmForm for forms (Enter in a field asks too).
          </Text>
          <HStack gap={2} wrap="wrap" align="end">
            <ActionButton
              label="Switch off (demo)"
              action={async () => {
                await wait(600)
                return { done: "Account switched off (demo)." }
              }}
              confirm={{
                title: "Switch off Northside Wireless?",
                description: "The dealer is signed out within the hour and can't sign in or place orders. You can switch the account back on at any time.",
                action: "Switch off",
                destructive: true,
              }}
            />
            <ConfirmForm
              action={() => notify.success("Removed $5.00 (demo).")}
              confirm={{
                title: "Remove $5.00 from Northside Wireless's wallet?",
                description: "The dealer sees this and your reason in their wallet history. It can't be undone; add funds again to correct it.",
                action: "Remove $5.00",
                destructive: true,
              }}
            >
              <SubmitButton variant="destructive">Remove funds (demo)</SubmitButton>
            </ConfirmForm>
          </HStack>
        </VStack>

        <VStack gap={3}>
          <Heading level={3}>Pending and unavailable</Heading>
          <HStack gap={2} wrap="wrap">
            <Button variant="primary" label="Saving" isLoading />
            <Button variant="primary" label="Deliver numbers" isDisabled tooltip="Paste or upload lines first" />
            <SubmitButton disabled disabledReason="The balance is already zero" variant="destructive">
              Remove funds
            </SubmitButton>
          </HStack>
          <Text type="supporting" as="p">
            Every submit shows its pending label and can&apos;t be pressed twice. A button that can&apos;t be used says why in its tooltip
            and stays focusable.
          </Text>
        </VStack>

        <Grid columns={{ minWidth: 260, max: 2 }} gap={4}>
          <VStack gap={3}>
            <Heading level={3}>Loading</Heading>
            <VStack gap={2}>
              <Skeleton height={20} width="40%" />
              <Skeleton height={16} width="80%" index={1} />
              <Skeleton height={16} width="65%" index={2} />
            </VStack>
            <Text type="supporting" as="p">
              loading.tsx draws the page&apos;s shape in Skeletons; no spinners in content.
            </Text>
          </VStack>
          <VStack gap={3}>
            <Heading level={3}>Empty</Heading>
            <Card>
              <EmptyState
                isCompact
                headingLevel={4}
                title="Nothing waiting"
                description="Orders that need filling by hand appear here the moment they arrive."
              />
            </Card>
          </VStack>
        </Grid>
      </VStack>
    </Card>
  )
}
