import { cn } from "@/lib/utils"

/** One site section: shared container, rhythm and an h2 that names the section. */
export function Section({
  id,
  title,
  intro,
  children,
  className,
  band = false,
}: {
  id?: string
  title?: string
  intro?: React.ReactNode
  children: React.ReactNode
  className?: string
  band?: boolean
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-16 md:py-24", band && "bg-canvas", className)}>
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        {title && (
          <div className="mb-10 flex max-w-[65ch] flex-col gap-3">
            <h2 className="type-title text-[1.75rem] md:text-[2.125rem]">{title}</h2>
            {intro && <p className="text-base text-muted-foreground">{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}
