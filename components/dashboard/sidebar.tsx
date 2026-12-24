"use client"

import { SignOutButton, UserButton } from "@clerk/nextjs"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Briefcase, Building2, ChevronDown, ExternalLink, FileText, FolderKanban,
  Globe, History, LayoutDashboard, LogOut, MessageSquareQuote, Phone, Plus, Type, type LucideIcon,
} from "lucide-react"
import { logout } from "@/app/dashboard/actions"
import { docIcons } from "@/components/dashboard/doc-icons"
import { docConfig, docTypes } from "@/lib/documents"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar"

type Counts = { projects: number; services: number }
type Item = { href: string; label: string; icon: LucideIcon; count?: keyof Counts }

const groups: { label: string; items: Item[] }[] = [
  { label: "Main", items: [{ href: "/dashboard", label: "Overview", icon: LayoutDashboard }] },
  {
    label: "Business",
    items: [
      { href: "/dashboard/documents", label: "Invoices & Documents", icon: FileText },
      { href: "/dashboard/history", label: "Document History", icon: History },
      { href: "/dashboard/companies", label: "My Companies", icon: Building2 },
    ],
  },
  {
    label: "Website",
    items: [
      { href: "/dashboard/page-text", label: "Landing Page Text", icon: Type },
      { href: "/dashboard/projects", label: "Projects", icon: FolderKanban, count: "projects" },
      { href: "/dashboard/services", label: "Services", icon: Briefcase, count: "services" },
      { href: "/dashboard/settings", label: "Contact & Homepage", icon: Phone },
      { href: "/dashboard/content", label: "Testimonials & FAQ", icon: MessageSquareQuote },
    ],
  },
]

// On dashboard.<domain> the address can be "/" or "/projects", which the server shows as "/dashboard/..."
function useCurrentPath() {
  const path = usePathname()
  if (path === "/dashboard" || path.startsWith("/dashboard/")) return path
  return path === "/" ? "/dashboard" : `/dashboard${path}`
}

const isActive = (path: string, href: string) =>
  path === href || (href !== "/dashboard" && path.startsWith(`${href}/`))

const itemClass =
  "relative h-9 gap-3 px-3 text-sidebar-foreground/75 [&>svg]:text-sidebar-foreground/50 hover:[&>svg]:text-sidebar-foreground " +
  "data-[active=true]:bg-primary/10 data-[active=true]:text-primary data-[active=true]:[&>svg]:text-primary " +
  "data-[active=true]:before:absolute data-[active=true]:before:inset-y-2 data-[active=true]:before:left-0 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-r-full data-[active=true]:before:bg-primary"

const signOutClass = `${itemClass} hover:bg-red-500/10 hover:text-red-400 hover:[&>svg]:text-red-400`

export function DashboardSidebar({ clerk, site, counts }: { clerk: boolean; site: string; counts: Counts }) {
  const path = useCurrentPath()
  const { setOpenMobile, isMobile } = useSidebar()
  const close = () => setOpenMobile(false)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3 group-data-[collapsible=icon]:px-2">
        <Link href="/dashboard" onClick={close} className="flex items-center gap-3 rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" className="size-10 shrink-0 rounded-lg ring-1 ring-white/10 group-data-[collapsible=icon]:size-8" />
          <span className="min-w-0 group-data-[collapsible=icon]:sr-only">
            <span className="block truncate font-serif text-lg font-bold leading-tight tracking-wide">STGC</span>
            <span className="block truncate text-xs text-muted-foreground">Admin Dashboard</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-1 [scrollbar-color:var(--sidebar-border)_transparent] [scrollbar-width:thin] group-data-[collapsible=icon]:overflow-y-auto group-data-[collapsible=icon]:[scrollbar-width:none]">
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    tooltip="New document"
                    className="h-10 bg-primary px-3 font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground data-[state=open]:hover:bg-primary/90 data-[state=open]:hover:text-primary-foreground"
                  >
                    <Plus />
                    <span className="flex-1">New document</span>
                    <ChevronDown className="group-data-[collapsible=icon]:hidden" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="start" className="w-56">
                  <DropdownMenuLabel className="text-xs text-muted-foreground">What do you want to generate?</DropdownMenuLabel>
                  {docTypes.map((type) => {
                    const Icon = docIcons[type]
                    return (
                      <DropdownMenuItem key={type} asChild className="cursor-pointer py-2 focus:[&_svg]:text-accent-foreground!">
                        <Link href={`/dashboard/documents/new?type=${type}`} onClick={close}><Icon /> {docConfig[type].label}</Link>
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <nav aria-label="Dashboard">
          {groups.map((group) => (
            <SidebarGroup key={group.label} className="py-1">
              <SidebarGroupLabel className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const active = isActive(path, item.href)
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton asChild isActive={active} tooltip={item.label} className={itemClass}>
                          <Link href={item.href} onClick={close} aria-current={active ? "page" : undefined}>
                            <item.icon />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                        {item.count && (
                          <SidebarMenuBadge className="top-2! right-2 rounded-full bg-sidebar-accent px-2 text-muted-foreground">
                            {counts[item.count]}
                          </SidebarMenuBadge>
                        )}
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="View website" className={itemClass}>
              <a href={site} target="_blank" rel="noreferrer">
                <Globe />
                <span className="flex-1">View website</span>
                <ExternalLink className="size-3.5! group-data-[collapsible=icon]:hidden" />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            {clerk ? (
              <SignOutButton redirectUrl="/dashboard/login">
                <SidebarMenuButton className={signOutClass}><LogOut /><span>Sign out</span></SidebarMenuButton>
              </SignOutButton>
            ) : (
              <form action={logout}>
                <SidebarMenuButton type="submit" tooltip="Sign out" className={signOutClass}><LogOut /><span>Sign out</span></SidebarMenuButton>
              </form>
            )}
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

export function DashboardTopbar({ clerk }: { clerk: boolean }) {
  const path = useCurrentPath()
  const group = groups.find((g) => g.items.some((i) => isActive(path, i.href)))
  const item = group?.items.find((i) => isActive(path, i.href))
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:px-6 [@media(max-height:500px)]:static">
      <SidebarTrigger className="size-9 text-muted-foreground hover:bg-card hover:text-foreground" />
      <span className="h-5 w-px bg-border" />
      <p className="flex min-w-0 items-center gap-2 text-sm">
        <span className="text-muted-foreground">{group?.label ?? "Dashboard"}</span>
        {item && <span className="text-muted-foreground/50">/</span>}
        {item && <span className="truncate font-medium">{item.label}</span>}
      </p>
      {clerk && <div className="ml-auto flex shrink-0"><UserButton /></div>}
    </header>
  )
}
