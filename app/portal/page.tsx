import { signOut } from "@/lib/actions/auth"
import { getSession } from "@/lib/auth"
import { Button } from "@/components/ui/button"

export default async function PortalHome() {
  const session = await getSession()
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
      <h1 className="type-page-title">Signed in as {session?.fullName}</h1>
      <form action={signOut}>
        <Button type="submit" variant="outline">Sign out</Button>
      </form>
    </main>
  )
}
