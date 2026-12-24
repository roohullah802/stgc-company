import { notFound } from "next/navigation"
import { DocumentForm } from "@/components/dashboard/document-form"
import { getDoc } from "@/lib/business"
import { docConfig } from "@/lib/documents"
import { documentFormData } from "@/lib/form-data"

export default async function EditDocument({ params }: { params: Promise<{ id: string }> }) {
  const doc = await getDoc((await params).id)
  if (!doc) notFound()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">Edit {docConfig[doc.type].label} {doc.number}</h1>
      <DocumentForm type={doc.type} doc={doc} {...await documentFormData(doc.type)} />
    </>
  )
}
