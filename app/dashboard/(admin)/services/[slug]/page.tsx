import { notFound } from "next/navigation"
import { saveService } from "@/app/dashboard/actions"
import { ActionForm, Field, ImageField, Rows } from "@/components/dashboard/form"
import { getContent } from "@/lib/content"
import { lineRules, pairRules, serviceRules } from "@/lib/rules"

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
        <Field name="title" rule={serviceRules.title} defaultValue={service?.title} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="short" rule={serviceRules.short} defaultValue={service?.short} hint="e.g. Transport" />
          <Field name="icon" rule={serviceRules.icon} defaultValue={service?.icon ?? "wrench"} />
        </div>
        <ImageField name="image" rule={serviceRules.image} defaultValue={service?.image} />
        <Field name="summary" rule={serviceRules.summary} defaultValue={service?.summary} area />
        <Rows label="Overview paragraphs" name="overview" initial={(service?.overview ?? []).map((value) => ({ value }))} rules={lineRules} area={["value"]} />
        <Rows label="What's included" name="scope" initial={service?.scope ?? []} rules={pairRules} area={["text"]} />
        <Rows label="Who it is for" name="idealFor" initial={(service?.idealFor ?? []).map((value) => ({ value }))} rules={lineRules} />
      </ActionForm>
    </>
  )
}
