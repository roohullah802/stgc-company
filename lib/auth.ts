import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const COOKIE = "stgc_admin"
const MAX_AGE = 60 * 60 * 8

const password = () => {
  const value = process.env.ADMIN_PASSWORD
  return value && value.length >= 10 ? value : null
}

const sign = (value: string) =>
  createHmac("sha256", `${process.env.SESSION_SECRET ?? ""}:${password()}`).update(value).digest("hex")

const same = (a: string, b: string) => {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

export async function signIn(attempt: string) {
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
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".")
  if (!password() || !signature || Number(expires) < Date.now() || !same(signature, sign(expires))) {
    redirect("/dashboard/login")
  }
}
