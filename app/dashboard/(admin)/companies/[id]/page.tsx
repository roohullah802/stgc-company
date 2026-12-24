import { notFound } from "next/navigation"
import { saveCompany } from "@/app/dashboard/business-actions"
import { ActionForm, Field } from "@/components/dashboard/form"
import { PictureField } from "@/components/dashboard/picture-field"
import { getCompanies } from "@/lib/business"
import { docTypes, standardTerms } from "@/lib/documents"
import { companyRules, termRules } from "@/lib/rules"

export default async function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = (await getCompanies()).find((x) => x.id === id)
  if (!c && id !== "new") notFound()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">{c ? "Edit company" : "New company"}</h1>
      <ActionForm action={saveCompany} submit="Save company" latin>
        <input type="hidden" name="id" value={c?.id ?? ""} />
        <Field name="name" rule={companyRules.name} defaultValue={c?.name} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="short" rule={companyRules.short} defaultValue={c?.short} hint="Up to 6 letters. Shown as the logo until you upload one." />
          <Field name="address" rule={companyRules.address} defaultValue={c?.address} />
          <Field name="phone" rule={companyRules.phone} defaultValue={c?.phone} />
          <Field name="email" rule={companyRules.email} defaultValue={c?.email} />
          <Field name="website" rule={companyRules.website} defaultValue={c?.website} />
          <Field name="trn" rule={companyRules.trn} defaultValue={c?.trn} hint="Needed to charge VAT on invoices" />
        </div>
        <Field name="bank" rule={companyRules.bank} defaultValue={c?.bank} area hint="Printed on invoices" />
        <div className="grid gap-6 sm:grid-cols-3">
          <PictureField label="Logo" name="logo" defaultValue={c?.logo} hint="PNG with a clear background looks best" />
          <PictureField label="Stamp" name="stamp" defaultValue={c?.stamp} hint="Only added when you tick it on a document" />
          <PictureField label="Signature" name="signature" defaultValue={c?.signature} hint="Only added when you tick it on a document" />
        </div>
        {docTypes.filter((t) => t !== "receipt").map((t) => (
          <Field key={t} name={`terms.${t}`} rule={termRules[t]} defaultValue={standardTerms(t, c)} area rows={6} hint={t === "po" ? "Leave empty to use the suggested terms." : undefined} />
        ))}
      </ActionForm>
    </>
  )
}
