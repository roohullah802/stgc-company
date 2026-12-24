import Link from "next/link"
import { Pencil, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DeleteButton } from "@/components/dashboard/form"

export function ItemList({
  kind,
  heading,
  items,
}: {
  kind: "projects" | "services"
  heading: string
  items: { slug: string; title: string; image: string; detail: string }[]
}) {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-bold">{heading}</h1>
        <Button asChild><Link href={`/dashboard/${kind}/new`}><Plus /> Add new</Link></Button>
      </div>
      {items.length === 0 && <p className="text-muted-foreground">Nothing here yet.</p>}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.slug} className="flex items-center gap-2 rounded-xl sm:gap-4 border border-border bg-card p-3">
            <img src={item.image} alt="" className="size-12 shrink-0 sm:size-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="break-words font-medium leading-snug sm:truncate">{item.title}</p>
              <p className="truncate text-sm text-muted-foreground">{item.detail}</p>
            </div>
            <Button asChild variant="ghost" size="icon">
              <Link href={`/dashboard/${kind}/${item.slug}`} aria-label={`Edit ${item.title}`}><Pencil /></Link>
            </Button>
            <DeleteButton kind={kind} slug={item.slug} title={item.title} />
          </li>
        ))}
      </ul>
    </>
  )
}
