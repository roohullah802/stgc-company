"use client"

import { useContent } from "@/components/content-provider"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SectionHeading } from "@/components/section-heading"

export function FAQ() {
  const { faqs } = useContent()
  if (faqs.length === 0) return null
  return (
    <section className="bg-background py-24">
      <div className="container mx-auto max-w-3xl px-4">
        <SectionHeading eyebrow="FAQ" title="Common Questions" />
        <Accordion type="single" collapsible>
          {faqs.map((faq) => (
            <AccordionItem key={faq.q} value={faq.q}>
              <AccordionTrigger className="text-base">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
