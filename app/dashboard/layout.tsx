import type { Metadata } from "next"
import { ClerkProvider } from "@clerk/nextjs"
import { clerkReady } from "@/lib/clerk-config"

export const metadata: Metadata = { title: "STGC Dashboard", robots: { index: false, follow: false } }

// same colours as the dashboard
const appearance = {
  variables: {
    colorPrimary: "#f59e0b", colorPrimaryForeground: "#0f172a", colorBackground: "#1e293b", colorForeground: "#f8fafc",
    colorMutedForeground: "#94a3b8", colorNeutral: "#ffffff", colorInput: "#0f172a", colorInputForeground: "#f8fafc", colorDanger: "#f87171",
  },
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!clerkReady) return children
  return (
    <ClerkProvider appearance={appearance} signInUrl="/dashboard/login" afterSignOutUrl="/dashboard/login" telemetry={false}>
      {children}
    </ClerkProvider>
  )
}
