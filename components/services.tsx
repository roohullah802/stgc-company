"use client"

import { useContent } from "@/components/content-provider"
import Link from "next/link"
import { PhoneCall } from "lucide-react"
import { telHref } from "@/lib/types"
import { ServiceCard } from "@/components/service-card"
import { SectionHeading } from "@/components/section-heading"
import { Button } from "@/components/ui/button"

export function Services() {
  const { services, settings } = useContent()
  return (
    <section id="services" className="bg-card/50 py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="What We Do"
          title="Comprehensive Services for Every Industry Need"
          text="From foundation to finish — we move, we build, we clear. Choose a service to see what is included."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
          <div className="flex flex-col justify-center rounded-xl bg-primary p-8 text-primary-foreground">
            <PhoneCall className="size-10" />
            <h3 className="mt-6 font-serif text-2xl font-bold">Not sure which service you need?</h3>
            <p className="mt-3 text-sm leading-relaxed">
              Describe the job and we will suggest the right team, vehicles and schedule.
            </p>
            <Button asChild size="lg" className="mt-6 bg-background text-foreground hover:bg-background/90">
              <Link href="/#contact">Talk to us</Link>
            </Button>
            <a href={telHref(settings.phone)} className="mt-4 text-center font-semibold underline underline-offset-4">
              {settings.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
