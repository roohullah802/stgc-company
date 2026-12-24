import { notFound } from "next/navigation"
import { saveProject } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows } from "@/components/dashboard/form"
import { factRules, lineRules, pairRules, projectRules } from "@/lib/rules"
import { getContent } from "@/lib/content"

export default async function EditProject({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { projects, services } = await getContent()
  const project = projects.find((p) => p.slug === slug)
  if (!project && slug !== "new") notFound()

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">{project ? "Edit project" : "New project"}</h1>
      <ActionForm key={slug} action={saveProject} submit="Save project">
        <input type="hidden" name="slug" value={project?.slug ?? ""} />
        <Field name="title" rule={projectRules.title} defaultValue={project?.title} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field name="category" rule={projectRules.category} defaultValue={project?.category} hint="e.g. Demolition" />
          <Field name="year" rule={projectRules.year} defaultValue={project?.year} />
          <Field name="location" rule={projectRules.location} defaultValue={project?.location} />
        </div>
        <ImageField name="image" rule={projectRules.image} defaultValue={project?.image} />
        <Field name="description" rule={projectRules.description} defaultValue={project?.description} area />
        <Rows label="Key figures" name="facts" initial={project?.facts ?? []} rules={factRules} />
        <Rows label="Scope of work" name="scope" initial={(project?.scope ?? []).map((value) => ({ value }))} rules={lineRules} />
        <Rows label="Site conditions" name="challenges" initial={project?.challenges ?? []} rules={pairRules} area={["text"]} />
        <fieldset className="rounded-xl border border-border p-4">
          <legend className="px-2 text-sm font-medium">Services involved</legend>
          {services.map((s) => (
            <label key={s.slug} className="flex items-center gap-2 py-1 text-sm">
              <input type="checkbox" name="services" value={s.slug} defaultChecked={project?.services.includes(s.slug)} />
              {s.title}
            </label>
          ))}
        </fieldset>
      </ActionForm>
    </>
  )
}
