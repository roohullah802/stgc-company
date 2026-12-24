import { cookies, headers } from "next/headers"
import { DashboardSidebar, DashboardTopbar } from "@/components/dashboard/sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { requireAdmin } from "@/lib/auth"
import { clerkReady } from "@/lib/clerk-config"
import { getContent } from "@/lib/content"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  const host = (await headers()).get("host") ?? ""
  const site = host.startsWith("dashboard.") ? `//${host.slice("dashboard.".length)}` : "/"
  const open = (await cookies()).get("sidebar_state")?.value !== "false"
  const { projects, services } = await getContent()

  return (
    <SidebarProvider defaultOpen={open}>
      <DashboardSidebar clerk={clerkReady} site={site} counts={{ projects: projects.length, services: services.length }} />
      <SidebarInset className="min-w-0">
        <DashboardTopbar clerk={clerkReady} />
        <div className="mx-auto w-full max-w-5xl p-5 md:p-10">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
