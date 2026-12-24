import { redirect } from "next/navigation"
import { SignIn, SignOutButton } from "@clerk/nextjs"
import { PasswordLogin } from "@/components/dashboard/password-login"
import { Button } from "@/components/ui/button"
import { clerkAccess } from "@/lib/auth"
import { adminEmails, clerkMode, missingKeys } from "@/lib/clerk-config"

function Box({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8">
      <h1 className="mb-6 font-serif text-2xl font-bold">STGC Dashboard</h1>
      {children}
    </div>
  )
}

async function Login() {
  if (!clerkMode) return <Box><PasswordLogin /></Box>

  const missing = [...missingKeys, ...(adminEmails.length ? [] : ["ADMIN_EMAILS"])]
  if (missing.length) {
    return (
      <Box>
        <p className="text-sm text-muted-foreground">Sign-in is not finished yet. Add these settings, then build and start the app again:</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm wrap-anywhere">{missing.map((name) => <li key={name}>{name}</li>)}</ul>
      </Box>
    )
  }

  const { status, email } = await clerkAccess()
  if (status === "allowed") redirect("/dashboard")
  if (status === "denied") {
    return (
      <Box>
        <p className="text-sm text-muted-foreground wrap-anywhere">{email ?? "This account"} does not have access to this dashboard. Its email must be verified and on the admin list.</p>
        <SignOutButton redirectUrl="/dashboard/login"><Button className="mt-5">Use another account</Button></SignOutButton>
      </Box>
    )
  }
  return <SignIn routing="hash" fallbackRedirectUrl="/dashboard" withSignUp={false} appearance={{ elements: { footerAction: { display: "none" } } }} />
}

export default function LoginPage() {
  return <main className="flex min-h-screen items-center justify-center px-4 py-8"><Login /></main>
}
