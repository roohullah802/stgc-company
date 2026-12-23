import Link from "next/link"
import { headers } from "next/headers"
import { logout } from "@/app/dashboard/actions"
import { requireAdmin } from "@/lib/auth"
import { Button } from "@/components/ui/button"

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/services", label: "Services" },
  { href: "/dashboard/settings", label: "Contact & Homepage" },
  { href: "/dashboard/content", label: "Testimonials & FAQ" },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  const host = (await headers()).get("host") ?? ""
  const site = host.startsWith("dashboard.") ? `//${host.slice("dashboard.".length)}` : "/"

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-card p-5 md:border-b-0 md:border-r">
        <p className="mb-6 font-serif text-xl font-bold text-primary">STGC Dashboard</p>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm hover:bg-background hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 flex gap-2">
          <Button asChild variant="outline" size="sm"><a href={site} target="_blank">View site</a></Button>
          <form action={logout}><Button variant="ghost" size="sm">Sign out</Button></form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-4xl p-5 md:p-10">{children}</main>
    </div>
  )
}
