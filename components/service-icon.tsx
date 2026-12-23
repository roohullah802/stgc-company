import { Building2, Hammer, Home, Paintbrush, Truck, Wrench } from "lucide-react"
import type { IconName } from "@/lib/types"

const icons = { building: Building2, hammer: Hammer, paint: Paintbrush, truck: Truck, home: Home, wrench: Wrench }

export function ServiceIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name] ?? Wrench
  return <Icon className={className} />
}
