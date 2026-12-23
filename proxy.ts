import { NextResponse, type NextRequest } from "next/server"

// dashboard.<your-domain> shows the dashboard. Set DASHBOARD_HOST to hide /dashboard on the public domain.
export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? ""
  const { pathname } = request.nextUrl
  const onDashboard = host.startsWith("dashboard.")
  const isDashboardPath = pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  if (onDashboard && !isDashboardPath) {
    const target = request.nextUrl.clone()
    target.pathname = pathname === "/" ? "/dashboard" : `/dashboard${pathname}`
    return NextResponse.rewrite(target)
  }
  const only = process.env.DASHBOARD_HOST
  if (only && isDashboardPath && host !== only) {
    return new NextResponse("Not found", { status: 404 })
  }
  return NextResponse.next()
}

export const config = { matcher: ["/((?!_next|uploads|.*\\.[a-z0-9]+$).*)"] }
