import type { Metadata } from "next"
import Link from "next/link"

import { ChangePasswordForm } from "@/components/auth/change-password-form"
import { PageHeader } from "@/components/patterns/page-header"
import { requireDealer } from "@/lib/auth"
import { getDealer } from "@/lib/data/portal"
import { phone } from "@/lib/format"

export const metadata: Metadata = { title: "Account" }

export default async function AccountPage() {
  const session = await requireDealer()
  const dealer = await getDealer(session.id)
  const details = [
    ["Business name", dealer.businessName],
    ["Your name", session.fullName],
    ["Sign-in email", session.email],
    ["Phone or WhatsApp", dealer.phone ? phone(dealer.phone) : "Not set"],
  ] as const

  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Account" />
      <section aria-labelledby="details" className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-4">
          <h2 id="details" className="type-title text-xl">
            Details
          </h2>
          <p className="text-sm text-muted-foreground">
            Need to change these?{" "}
            <Link href="/contact" className="text-primary underline-offset-4 hover:underline">
              Contact us
            </Link>
            .
          </p>
        </div>
        <dl className="divide-y rounded-lg border bg-card lg:col-span-8">
          {details.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="text-sm text-muted-foreground sm:w-44 sm:shrink-0">{label}</dt>
              <dd className="font-medium break-all">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="password" className="grid gap-6 border-t pt-10 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-4">
          <h2 id="password" className="type-title text-xl">
            Password
          </h2>
          <p className="text-sm text-muted-foreground">Forgotten it? Sign out and use Forgot password on the sign-in page.</p>
        </div>
        <div className="lg:col-span-8">
          <ChangePasswordForm email={session.email} />
        </div>
      </section>
    </div>
  )
}
