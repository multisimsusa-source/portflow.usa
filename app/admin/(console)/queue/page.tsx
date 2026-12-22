import { Button } from "@astryxdesign/core/Button"
import { VStack } from "@astryxdesign/core/VStack"

import { PageHeader } from "@/components/patterns/page-header"
import { signOut } from "@/lib/actions/auth"
import { getSession } from "@/lib/auth"

export default async function QueuePage() {
  const session = await getSession()
  return (
    <VStack gap={4}>
      <PageHeader title={`Queue: ${session?.fullName ?? ""}`} />
      <form action={signOut}>
        <Button type="submit" variant="secondary" label="Sign out" />
      </form>
    </VStack>
  )
}
