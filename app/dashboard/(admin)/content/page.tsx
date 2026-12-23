import { saveLists } from "@/app/dashboard/actions"
import { ActionForm, Rows } from "@/components/dashboard/form"
import { getContent } from "@/lib/content"

export default async function ContentPage() {
  const { testimonials, faqs } = await getContent()
  return (
    <>
      <h1 className="mb-2 font-serif text-3xl font-bold">Testimonials & FAQ</h1>
      <p className="mb-6 text-sm text-muted-foreground">Remove every row to hide that section on the website.</p>
      <ActionForm action={saveLists} submit="Save changes">
        <Rows label="Testimonials" name="testimonials" initial={testimonials} fields={[{ key: "author", label: "Name" }, { key: "role", label: "Job title" }, { key: "company", label: "Company" }, { key: "quote", label: "What they said", area: true }]} />
        <Rows label="Frequently asked questions" name="faqs" initial={faqs} fields={[{ key: "q", label: "Question", area: true }, { key: "a", label: "Answer", area: true }]} />
      </ActionForm>
    </>
  )
}
