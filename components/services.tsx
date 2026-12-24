"use client"

import { useContent } from "@/components/content-provider"
import Link from "next/link"
import { PhoneCall } from "lucide-react"
import { telHref } from "@/lib/types"
import { ServiceCard } from "@/components/service-card"
import { SectionHeading } from "@/components/section-heading"
import { Button } from "@/components/ui/button"

export function Services() {
  const { services, settings, page } = useContent()
  return (
    <section id="services" className="bg-card/50 py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow={page.servicesEyebrow}
          title={page.servicesTitle}
          text={page.servicesText}
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
          <div className="flex flex-col justify-center rounded-xl bg-primary p-8 text-primary-foreground">
            <PhoneCall className="size-10" />
            <h3 className="mt-6 font-serif text-2xl font-bold">{page.helpTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed">
              {page.helpText}
            </p>
            <Button asChild size="lg" className="mt-6 bg-background text-foreground hover:bg-background/90">
              <Link href="/#contact">Talk to us</Link>
            </Button>
            <a href={telHref(settings.phone)} className="mt-2 py-2 text-center font-semibold underline underline-offset-4">
              {settings.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
