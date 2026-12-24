import { createHmac, timingSafeEqual } from "node:crypto"
import { auth, currentUser } from "@clerk/nextjs/server"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"
import { adminEmails, clerkMode, clerkReady } from "./clerk-config"

/** Clerk sign-in: who is asking, and is their verified email on the ADMIN_EMAILS list? */
export const clerkAccess = cache(async (): Promise<{ status: "signed-out" | "denied" | "allowed"; email?: string }> => {
  if (!clerkReady || !(await auth()).userId) return { status: "signed-out" }
  const user = await currentUser()
  if (!user) return { status: "signed-out" }
  const allowed = user.emailAddresses.some(
    (e) => e.verification?.status === "verified" && adminEmails.includes(e.emailAddress.toLowerCase())
  )
  return { status: allowed ? "allowed" : "denied", email: user.primaryEmailAddress?.emailAddress }
})

// Password sign-in, used only until the Clerk keys are added

const COOKIE = "stgc_admin"
const MAX_AGE = 60 * 60 * 8

// the live site is open to the internet, so it needs a longer password
export const minPassword = process.env.VERCEL ? 10 : 8

export const password = () => {
  const value = process.env.ADMIN_PASSWORD
  return value && value.length >= minPassword ? value : null
}

const sign = (value: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET ?? ""}:${password()}`).update(value).digest("hex")

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export async function signIn(attempt: string) {
  if (clerkMode) return false
  const expected = password()
  if (!expected || !same(sign(attempt), sign(expected))) return false
  const expires = String(Date.now() + MAX_AGE * 1000)
  ;(await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  })
  return true
}

export async function signOut() {
  ;(await cookies()).delete(COOKIE)
}

export async function requireAdmin() {
  if (clerkMode) {
    if ((await clerkAccess()).status !== "allowed") redirect("/dashboard/login")
    return
  }
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".")
  if (!password() || !signature || Number(expires) < Date.now() || !same(signature, sign(expires))) {
    redirect("/dashboard/login")
  }
}
