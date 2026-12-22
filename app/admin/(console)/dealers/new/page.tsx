import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { DealerForm } from "@/components/admin/dealer-form"
import { PageHeader } from "@/components/patterns/page-header"
import { createDealer } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New dealer" }

export default async function NewDealerPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/dealers" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        Dealers
      </Link>
      <PageHeader title="New dealer" description="Creates the account and emails a link to set a password. Add funds and special prices after." />
      <DealerForm action={createDealer} submitLabel="Create and send invite" withEmail />
    </div>
  )
}
