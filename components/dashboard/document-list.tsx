import Link from "next/link"
import { Pencil } from "lucide-react"
import { docIcons } from "@/components/dashboard/doc-icons"
import { Button } from "@/components/ui/button"
import { docConfig, longDate, money, totals, type Doc } from "@/lib/documents"

const zone = "Asia/Dubai"
const dayOf = (time: string | number) => new Date(time).toLocaleDateString("en-CA", { timeZone: zone })
const clock = (time: string) => new Date(time).toLocaleTimeString("en-US", { timeZone: zone, hour: "numeric", minute: "2-digit" })

function dayLabel(day: string) {
  if (day === dayOf(Date.now())) return "Today"
  if (day === dayOf(Date.now() - 86_400_000)) return "Yesterday"
  return longDate(day)
}

/** Documents, newest first, under the day they were generated. */
export function DocumentList({ docs }: { docs: Doc[] }) {
  const days = new Map<string, Doc[]>()
  for (const d of docs) {
    const day = dayOf(d.createdAt)
    days.set(day, [...(days.get(day) ?? []), d])
  }
  return (
    <div className="space-y-7">
      {[...days].map(([day, list]) => (
        <section key={day}>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{dayLabel(day)}</h2>
          <ul className="space-y-3">
            {list.map((d) => {
              const Icon = docIcons[d.type]
              const name = `${docConfig[d.type].label} ${d.number}`
              return (
                <li key={d.id} className="flex items-center rounded-xl border border-border bg-card pr-2 transition-colors hover:border-primary">
                  <Link href={`/dashboard/documents/${d.id}`} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1 p-4 sm:flex-nowrap">
                    <span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary sm:grid"><Icon className="size-5" /></span>
                    <span className="w-full min-w-0 sm:flex-1">
                      <span className="block font-medium wrap-anywhere">{name}</span>
                      <span className="block text-sm wrap-anywhere">{d.party.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        Generated {clock(d.createdAt)}
                        {d.updatedAt && ` · Edited ${dayOf(d.updatedAt) === day ? "" : `${longDate(dayOf(d.updatedAt))}, `}${clock(d.updatedAt)}`}
                      </span>
                    </span>
                    <span className="whitespace-nowrap font-medium tabular-nums text-primary sm:text-foreground">AED {money(totals(d).total)}</span>
                  </Link>
                  <Button asChild variant="ghost" size="sm" className="h-10 shrink-0">
                    <Link href={`/dashboard/documents/${d.id}/edit`} aria-label={`Open form of ${name}`}><Pencil /><span className="hidden sm:inline">Open form</span></Link>
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
