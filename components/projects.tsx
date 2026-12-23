"use client"

import { useState } from "react"
import { useContent } from "@/components/content-provider"
import { ProjectCard } from "@/components/project-card"
import { SectionHeading } from "@/components/section-heading"

export function Projects() {
  const { projects } = useContent()
  const [filter, setFilter] = useState("All")
  const filters = ["All", ...new Set(projects.flatMap((p) => p.category.split("&").map((c) => c.trim())))]
  const visible = projects.filter((p) => filter === "All" || p.category.includes(filter))

  return (
    <section id="projects" className="bg-background py-24">
      <div className="container mx-auto px-4">
        <SectionHeading
          eyebrow="Our Work"
          title="Recent Projects & Experience"
          text="Work delivered in Abu Dhabi and Dubai. Select a project to see its scope and site conditions."
        />
        <div className="mb-10 flex flex-wrap justify-center gap-3">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  )
}
