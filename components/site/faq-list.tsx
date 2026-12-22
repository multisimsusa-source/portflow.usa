import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Faq } from "@/lib/faq"

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <Accordion className="border-t">
      {items.map((item) => (
        <AccordionItem key={item.q} value={item.q}>
          <AccordionTrigger className="py-5 text-base font-semibold">{item.q}</AccordionTrigger>
          <AccordionContent className="max-w-[65ch] pb-5 text-base leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
