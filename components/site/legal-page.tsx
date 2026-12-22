import { PageIntro } from "@/components/site/page-intro"

/** Long-form legal text: one readable column, numbered sections, no decoration. */
export function LegalPage({ title, updated, lead, children }: { title: string; updated: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <PageIntro title={title} lead={lead}>
        <p className="text-sm text-muted-foreground">Last updated {updated}</p>
      </PageIntro>
      <article className="mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-20">
        <div className="flex max-w-[68ch] flex-col gap-4 text-base leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2:first-child]:mt-0 [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </article>
    </>
  )
}

export const LEGAL_UPDATED = "22 December 2026"
