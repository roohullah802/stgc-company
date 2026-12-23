import Link from "next/link"
import { getContent } from "@/lib/content"

export default async function Overview() {
  const { projects, services, testimonials, faqs } = await getContent()
  const cards = [
    { label: "Projects", count: projects.length, href: "/dashboard/projects" },
    { label: "Services", count: services.length, href: "/dashboard/services" },
    { label: "Testimonials", count: testimonials.length, href: "/dashboard/content" },
    { label: "FAQs", count: faqs.length, href: "/dashboard/content" },
  ]
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-xl border border-border bg-card p-6 hover:border-primary">
            <p className="font-serif text-4xl font-bold text-primary">{c.count}</p>
            <p className="text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
