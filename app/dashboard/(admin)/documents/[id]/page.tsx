import { notFound } from "next/navigation"
import { DocumentViewer } from "@/components/dashboard/document-viewer"
import { getCompanies, getDoc } from "@/lib/business"

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const doc = await getDoc((await params).id)
  if (!doc) notFound()
  const company = (await getCompanies()).find((c) => c.id === doc.companyId)
  const images = { logo: company?.logo ?? "", stamp: company?.stamp ?? "", signature: company?.signature ?? "" }
  return <DocumentViewer doc={doc} images={images} />
}
