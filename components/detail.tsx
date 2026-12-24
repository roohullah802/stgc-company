"use client"

import { useContent } from "@/components/content-provider"
import Link from "next/link"
import { ChevronRight, MessageCircle, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { sized, telHref, waHref } from "@/lib/types"

export function DetailHero({
  image,
  section,
  anchor,
  title,
  text,
  eyebrow,
}: {
  image: string
  section: string
  anchor: string
  title: string
  text: string
  eyebrow: string
}) {
  return (
    <header className="relative flex min-h-[65vh] items-end overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${sized(image, 1920)}')` }} />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
      <div className="container relative mx-auto px-4 pb-14 pt-32">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="py-2 hover:text-primary">Home</Link>
          <ChevronRight className="size-4" />
          <Link href={anchor} className="py-2 hover:text-primary">{section}</Link>
          <ChevronRight className="size-4" />
          <span aria-current="page" className="text-foreground">{title}</span>
        </nav>
        <span className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
          {eyebrow}
        </span>
        <h1 className="mt-5 max-w-4xl text-balance font-serif text-4xl font-bold md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">{text}</p>
      </div>
    </header>
  )
}

export function QuoteSidebar({ subject }: { subject: string }) {
  const { settings } = useContent()
  const message = `Hello STGC, I would like a quote regarding: ${subject}`
  return (
    <aside className="h-fit rounded-xl border border-primary/30 bg-card p-7 lg:sticky lg:top-28">
      <h2 className="font-serif text-2xl font-bold">Request a quote</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Tell us your location, timeline and scope. We will arrange a consultation and site visit.
      </p>
      <div className="mt-6 space-y-3">
        <Button asChild size="lg" className="w-full">
          <a href={waHref(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer">
            <MessageCircle /> WhatsApp us
          </a>
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full">
          <a href={telHref(settings.phone)}><Phone /> {settings.phone}</a>
        </Button>
        <Button asChild variant="link" className="w-full">
          <Link href="/#contact">Or use the enquiry form</Link>
        </Button>
      </div>
    </aside>
  )
}
