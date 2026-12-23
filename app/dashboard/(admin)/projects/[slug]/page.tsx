import { notFound } from "next/navigation"
import { saveProject } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows } from "@/components/dashboard/form"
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
        <Field label="Title" name="title" defaultValue={project?.title} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Category" name="category" defaultValue={project?.category} hint="e.g. Demolition" />
          <Field label="Year" name="year" defaultValue={project?.year} />
          <Field label="Location" name="location" defaultValue={project?.location} />
        </div>
        <ImageField label="Photo" name="image" defaultValue={project?.image} />
        <Field label="Short description" name="description" defaultValue={project?.description} area />
        <Rows label="Key figures" name="facts" initial={project?.facts ?? []} fields={[{ key: "value", label: "Number, e.g. 700" }, { key: "label", label: "Label, e.g. sqm" }]} />
        <Rows label="Scope of work" name="scope" initial={(project?.scope ?? []).map((value) => ({ value }))} fields={[{ key: "value", label: "Task" }]} />
        <Rows label="Site conditions" name="challenges" initial={project?.challenges ?? []} fields={[{ key: "title", label: "Heading" }, { key: "text", label: "Details", area: true }]} />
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
