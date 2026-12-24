import Link from "next/link"
import { Plus } from "lucide-react"
import { DocumentList } from "@/components/dashboard/document-list"
import { Button } from "@/components/ui/button"
import { getDocs } from "@/lib/business"
import { docConfig, docTypes } from "@/lib/documents"

export default async function DocumentsPage() {
  const docs = await getDocs()
  return (
    <>
      <h1 className="mb-6 font-serif text-3xl font-bold">Invoices & Documents</h1>
      <div className="mb-10 grid gap-3 sm:grid-cols-2">
        {docTypes.map((t) => (
          <Button key={t} asChild size="lg" className="h-14 justify-start text-base">
            <Link href={`/dashboard/documents/new?type=${t}`}><Plus /> Generate {docConfig[t].label}</Link>
          </Button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="font-serif text-xl font-bold">Recent documents</p>
        <Button asChild variant="outline" size="sm"><Link href="/dashboard/history">View full history ({docs.length})</Link></Button>
      </div>
      {docs.length === 0 && <p className="text-muted-foreground">Nothing here yet. Documents appear as soon as you generate them.</p>}
      <DocumentList docs={docs.slice(0, 5)} />
    </>
  )
}
