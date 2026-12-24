import { notFound } from "next/navigation"
import { DocumentForm } from "@/components/dashboard/document-form"
import { docConfig, docTypes, type DocType } from "@/lib/documents"
import { documentFormData } from "@/lib/form-data"

export default async function NewDocument({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const type = (await searchParams).type as DocType
  if (!docTypes.includes(type)) notFound()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">New {docConfig[type].label}</h1>
      <DocumentForm key={type} type={type} {...await documentFormData(type)} />
    </>
  )
}
