import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getCompanies } from "@/lib/business"

export default async function CompaniesPage() {
  const companies = await getCompanies()
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold">My Companies</h1>
        <Button asChild><Link href="/dashboard/companies/new"><Plus /> Add company</Link></Button>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">The companies you issue documents from, with their logo, stamp and signature.</p>
      <ul className="space-y-3">
        {companies.map((c) => (
          <li key={c.id}>
            <Link href={`/dashboard/companies/${c.id}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary">
              <span className="block font-medium">{c.name}</span>
              <span className="text-sm text-muted-foreground">{c.address} · {c.trn ? `TRN ${c.trn}` : "No TRN added"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
