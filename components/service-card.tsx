import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { sized } from "@/lib/types"
import type { Service } from "@/lib/types"
import { ServiceIcon } from "@/components/service-icon"

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card outline-none transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-2xl focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="relative h-52 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
          style={{ backgroundImage: `url('${sized(service.image, 800)}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
        <span className="absolute bottom-3 left-6 flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ServiceIcon name={service.icon} className="size-6" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-xl font-bold group-hover:text-primary">{service.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{service.summary}</p>
        <ul className="mt-4 flex-1 space-y-2">
          {service.scope.map((item) => (
            <li key={item.title} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Check className="size-4 shrink-0 text-primary" />
              {item.title}
            </li>
          ))}
        </ul>
        <span className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-sm font-medium text-primary transition-all group-hover:gap-3">
          View service details <ArrowRight className="size-4" />
        </span>
      </div>
    </Link>
  )
}
