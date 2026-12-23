import { notFound } from "next/navigation"
import { saveService } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows, inputClass } from "@/components/dashboard/form"
import { getContent } from "@/lib/content"
import { iconNames } from "@/lib/types"

export default async function EditService({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { services } = await getContent()
  const service = services.find((s) => s.slug === slug)
  if (!service && slug !== "new") notFound()

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">{service ? "Edit service" : "New service"}</h1>
      <ActionForm key={slug} action={saveService} submit="Save service">
        <input type="hidden" name="slug" value={service?.slug ?? ""} />
        <Field label="Title" name="title" defaultValue={service?.title} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Short name" name="short" defaultValue={service?.short} hint="e.g. Transport" />
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Icon</span>
            <select name="icon" defaultValue={service?.icon ?? "wrench"} className={inputClass}>
              {iconNames.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </label>
        </div>
        <ImageField label="Photo" name="image" defaultValue={service?.image} />
        <Field label="Summary" name="summary" defaultValue={service?.summary} area />
        <Rows label="Overview paragraphs" name="overview" initial={(service?.overview ?? []).map((value) => ({ value }))} fields={[{ key: "value", label: "Paragraph", area: true }]} />
        <Rows label="What's included" name="scope" initial={service?.scope ?? []} fields={[{ key: "title", label: "Item" }, { key: "text", label: "Details", area: true }]} />
        <Rows label="Who it is for" name="idealFor" initial={(service?.idealFor ?? []).map((value) => ({ value }))} fields={[{ key: "value", label: "Customer type" }]} />
      </ActionForm>
    </>
  )
}
