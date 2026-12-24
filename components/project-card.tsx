import Link from "next/link"
import { ArrowUpRight, Calendar, MapPin } from "lucide-react"
import { sized } from "@/lib/types"
import type { Project } from "@/lib/types"

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-xl border border-border/60 outline-none transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-2xl focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
        style={{ backgroundImage: `url('${sized(project.image, 800)}')` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
      <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
        {project.category}
      </span>
      <span className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-background/80 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
        <ArrowUpRight className="size-5" />
      </span>
      <div className="absolute inset-x-0 bottom-0 p-6">
        <div className="mb-3 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar className="size-3" />{project.year}</span>
          <span className="flex items-center gap-1"><MapPin className="size-3" />{project.location}</span>
        </div>
        <h3 className="font-serif text-xl font-bold group-hover:text-primary">{project.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
        <span className="mt-4 inline-block text-sm font-medium text-primary">View project details</span>
      </div>
    </Link>
  )
}
