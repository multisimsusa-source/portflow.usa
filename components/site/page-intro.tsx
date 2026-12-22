import { cn } from "@/lib/utils"

/** The top of an inner website page: one h1, a lead, optional actions. */
export function PageIntro({
  title,
  lead,
  children,
  className,
}: {
  title: React.ReactNode
  lead?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-b", className)}>
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 pt-12 pb-12 md:px-8 md:pt-16 md:pb-16">
        <h1 className="type-display max-w-[20ch] text-[2.25rem] md:text-[3rem]">{title}</h1>
        {lead && <p className="max-w-[56ch] text-lg text-muted-foreground">{lead}</p>}
        {children && <div className="mt-2 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  )
}
