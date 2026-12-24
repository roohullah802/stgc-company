import Link from "next/link"
import { DocumentList } from "@/components/dashboard/document-list"
import { inputClass } from "@/components/dashboard/input-class"
import { Button } from "@/components/ui/button"
import { getDocs } from "@/lib/business"
import { docConfig, docTypes } from "@/lib/documents"

const step = 50

export default async function HistoryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const text = (key: string) => (typeof params[key] === "string" ? params[key] : "")
  const type = docTypes.find((t) => t === text("type"))
  const q = text("q").trim()
  const show = Math.max(step, Number(text("show")) || 0)
  const all = await getDocs()
  const found = all.filter((d) => `${docConfig[d.type].label} ${d.number} ${d.party.name} ${d.company.name}`.toLowerCase().includes(q.toLowerCase()))
  const docs = type ? found.filter((d) => d.type === type) : found
  const link = (next: { type?: string; show?: number }) => {
    const query = new URLSearchParams(Object.entries({ type: next.type ?? "", q, show: next.show ? String(next.show) : "" }).filter(([, v]) => v))
    return `/dashboard/history${query.size ? `?${query}` : ""}`
  }
  const tabs = [
    { key: undefined, label: "All", count: found.length },
    ...docTypes.map((t) => ({ key: t, label: `${docConfig[t].label}s`, count: found.filter((d) => d.type === t).length })),
  ]

  return (
    <>
      <h1 className="font-serif text-3xl font-bold">Document History</h1>
      <p className="mb-6 mt-1 text-sm text-muted-foreground">Every document you generate is saved here. Click one to see it, print it or share it.</p>
      <form className="mb-4 flex gap-2">
        {type && <input type="hidden" name="type" value={type} />}
        <input key={q} name="q" defaultValue={q} placeholder="Search number or name" aria-label="Search" className={`${inputClass} sm:max-w-sm`} />
        <Button variant="outline">Search</Button>
      </form>
      <nav aria-label="Document type" className="mb-7 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={link({ type: t.key })}
            aria-current={t.key === type ? "true" : undefined}
            className="rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground aria-[current]:border-primary aria-[current]:bg-primary/10 aria-[current]:text-primary"
          >
            {t.label} <span className="ml-1 tabular-nums opacity-70">{t.count}</span>
          </Link>
        ))}
      </nav>
      {docs.length === 0 && <p className="text-muted-foreground">{all.length ? "No documents found." : "Nothing here yet. Documents appear as soon as you generate them."}</p>}
      <DocumentList docs={docs.slice(0, show)} />
      {docs.length > show && (
        <Button asChild variant="outline" className="mt-6"><Link href={link({ type, show: show + step })} scroll={false}>Show more ({docs.length - show} left)</Link></Button>
      )}
    </>
  )
}
