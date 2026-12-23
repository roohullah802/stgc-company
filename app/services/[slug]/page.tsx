import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Process } from "@/components/process"
import { DetailHero, QuoteSidebar } from "@/components/detail"
import { ProjectCard } from "@/components/project-card"
import { getContent } from "@/lib/content"
import { ServiceIcon } from "@/components/service-icon"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { services, projects } = await getContent()
  const service = services.find((s) => s.slug === slug)
  return service ? { title: `${service.title} | STGC`, description: service.summary } : {}
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params
  const { services, projects } = await getContent()
  const service = services.find((s) => s.slug === slug)
  if (!service) notFound()
  const related = projects.filter((p) => p.services.includes(service.slug)).slice(0, 3)

  return (
    <main>
      <Navbar />
      <DetailHero
        image={service.image}
        section="Services"
        anchor="/#services"
        eyebrow={service.short}
        title={service.title}
        text={service.summary}
      />

      <section className="py-20">
        <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="font-serif text-3xl font-bold">Overview</h2>
            {service.overview.map((p) => (
              <p key={p} className="mt-4 text-lg leading-relaxed text-muted-foreground">{p}</p>
            ))}

            <h2 className="mt-12 font-serif text-3xl font-bold">What&apos;s included</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.scope.map((item) => (
                <div key={item.title} className="rounded-xl border border-border/60 bg-card p-6">
                  <CheckCircle2 className="size-6 text-primary" />
                  <h3 className="mt-4 font-serif text-lg font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>

            <h2 className="mt-12 font-serif text-3xl font-bold">Who it is for</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {service.idealFor.map((item) => (
                <li key={item} className="rounded-full border border-border px-5 py-2 text-sm">{item}</li>
              ))}
            </ul>
          </div>
          <QuoteSidebar subject={service.title} />
        </div>
      </section>

      <Process />

      {related.length > 0 && (
        <section className="py-20">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 font-serif text-3xl font-bold">Related projects</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <ProjectCard key={p.slug} project={p} />)}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-6 font-serif text-2xl font-bold">Other services</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.filter((s) => s.slug !== slug).map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-primary"
              >
                <ServiceIcon name={s.icon} className="size-6 text-primary" />
                <p className="mt-3 font-medium">{s.title}</p>
                <ArrowRight className="mt-3 size-4 text-primary transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
