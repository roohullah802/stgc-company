import { saveLists } from "@/app/dashboard/actions"
import { ActionForm, Rows } from "@/components/dashboard/form"
import { faqRules, testimonialRules } from "@/lib/rules"
import { getContent } from "@/lib/content"

export default async function ContentPage() {
  const { testimonials, faqs } = await getContent()
  return (
    <>
      <h1 className="mb-2 font-serif text-3xl font-bold">Testimonials & FAQ</h1>
      <p className="mb-6 text-sm text-muted-foreground">Remove every row to hide that section on the website.</p>
      <ActionForm action={saveLists} submit="Save changes">
        <Rows label="Testimonials" name="testimonials" initial={testimonials} rules={testimonialRules} area={["quote"]} />
        <Rows label="Frequently asked questions" name="faqs" initial={faqs} rules={faqRules} area={["q", "a"]} />
      </ActionForm>
    </>
  )
}
