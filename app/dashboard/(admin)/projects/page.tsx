import { ItemList } from "@/components/dashboard/item-list"
import { getContent } from "@/lib/content"

export default async function Projects() {
  const { projects } = await getContent()
  return (
    <ItemList
      kind="projects"
      heading="Projects"
      items={projects.map((p) => ({ ...p, detail: `${p.category} · ${p.location} · ${p.year}` }))}
    />
  )
}
