import { clerkMiddleware } from "@clerk/nextjs/server"
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server"
import { clerkReady } from "@/lib/clerk-config"

const hostOf = (request: NextRequest) => request.headers.get("host") ?? ""
const isDashboardPath = (path: string) => path === "/dashboard" || path.startsWith("/dashboard/")
const only = process.env.DASHBOARD_HOST

// dashboard.<your-domain> shows the dashboard: "/projects" there means "/dashboard/projects"
function route(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (!hostOf(request).startsWith("dashboard.") || isDashboardPath(pathname)) return NextResponse.next()
  const target = request.nextUrl.clone()
  target.pathname = pathname === "/" ? "/dashboard" : `/dashboard${pathname}`
  return NextResponse.rewrite(target)
}

// Reads the Clerk sign-in. requireAdmin() in lib/auth.ts then decides on every page, action and private record.
const withClerk = clerkMiddleware((_auth, request) => route(request), only ? { authorizedParties: [`https://${only}`] } : {})

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const dashboard = isDashboardPath(request.nextUrl.pathname)
  // Set DASHBOARD_HOST to hide /dashboard on the public domain
  if (only && dashboard && hostOf(request) !== only) return new NextResponse("Not found", { status: 404 })
  // the public website never needs Clerk
  if (clerkReady && (dashboard || hostOf(request).startsWith("dashboard."))) return withClerk(request, event)
  return route(request)
}

export const config = { matcher: ["/((?!_next|uploads|.*\\.[a-z0-9]+$).*)"] }
