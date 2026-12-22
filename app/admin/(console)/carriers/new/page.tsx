import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { CarrierForm } from "@/components/admin/carrier-form"
import { PageHeader } from "@/components/patterns/page-header"
import { saveCarrier } from "@/lib/actions/carriers"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "New carrier" }

export default async function NewCarrierPage() {
  await requireAdmin()
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/carriers" className="inline-flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden />
        Carriers
      </Link>
      <PageHeader title="New carrier" description="It stays switched off until you switch it on. You can add the logo after saving." />
      <CarrierForm action={saveCarrier.bind(null, null)} submitLabel="Save carrier" />
    </div>
  )
}
