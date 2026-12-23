import { ItemList } from "@/components/dashboard/item-list"
import { getContent } from "@/lib/content"

export default async function Services() {
  const { services } = await getContent()
  return <ItemList kind="services" heading="Services" items={services.map((s) => ({ ...s, detail: s.summary }))} />
}
