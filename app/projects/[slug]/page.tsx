import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { DetailHero, QuoteSidebar } from "@/components/detail"
import { getContent } from "@/lib/content"
import { ServiceIcon } from "@/components/service-icon"

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const { projects } = await getContent()
  const project = projects.find((p) => p.slug === slug)
  return project ? { title: `${project.title} | STGC Projects`, description: project.description } : {}
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const { projects, services } = await getContent()
  const index = projects.findIndex((p) => p.slug === slug)
  if (index < 0) notFound()
  const project = projects[index]
  const previous = projects[(index - 1 + projects.length) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const used = services.filter((s) => project.services.includes(s.slug))
  const facts = [...project.facts, { value: project.year, label: "year" }, { value: project.location, label: "location" }]

  return (
    <main>
      <Navbar />
      <DetailHero
        image={project.image}
        section="Projects"
        anchor="/#projects"
        eyebrow={project.category}
        title={project.title}
        text={project.description}
      />

      <div className="border-y border-border bg-card">
        <dl className="container mx-auto flex flex-wrap gap-x-16 gap-y-6 px-4 py-8">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="text-sm capitalize text-muted-foreground">{f.label}</dt>
              <dd className="font-serif text-3xl font-bold text-primary">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="py-20">
        <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="font-serif text-3xl font-bold">Scope of work</h2>
            <ul className="mt-6 space-y-3">
              {project.scope.map((item) => (
                <li key={item} className="flex items-center gap-3 text-lg text-muted-foreground">
                  <CheckCircle2 className="size-5 shrink-0 text-primary" />{item}
                </li>
              ))}
            </ul>

            <h2 className="mt-12 font-serif text-3xl font-bold">Site conditions</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {project.challenges.map((c) => (
                <div key={c.title} className="rounded-xl border border-border/60 bg-card p-6">
                  <h3 className="font-serif text-lg font-bold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
                </div>
              ))}
            </div>

            {used.length > 0 && (
              <>
                <h2 className="mt-12 font-serif text-3xl font-bold">Services involved</h2>
                <div className="mt-6 flex flex-wrap gap-3">
                  {used.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      className="flex items-center gap-2 rounded-full border border-border px-5 py-2 text-sm transition-colors hover:border-primary hover:text-primary"
                    >
                      <ServiceIcon name={s.icon} className="size-4 text-primary" />{s.title}
                    </Link>
                  ))}
                </div>
              </>
            )}
            <p className="mt-10 text-xs text-muted-foreground">Photography is illustrative.</p>
          </div>
          <QuoteSidebar subject={`a project like ${project.title}`} />
        </div>
      </section>

      <nav aria-label="More projects" className="border-t border-border">
        <div className="container mx-auto grid gap-4 px-4 py-10 sm:grid-cols-2">
          <Link href={`/projects/${previous.slug}`} className="group rounded-xl border border-border/60 p-6 hover:border-primary">
            <span className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" />Previous project</span>
            <span className="mt-2 block font-serif text-lg font-bold group-hover:text-primary">{previous.title}</span>
          </Link>
          <Link href={`/projects/${next.slug}`} className="group rounded-xl border border-border/60 p-6 text-right hover:border-primary">
            <span className="flex items-center justify-end gap-2 text-sm text-muted-foreground">Next project<ArrowRight className="size-4" /></span>
            <span className="mt-2 block font-serif text-lg font-bold group-hover:text-primary">{next.title}</span>
          </Link>
        </div>
      </nav>
      <Footer />
    </main>
  )
}
