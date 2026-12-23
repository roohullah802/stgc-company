"use client"

import { login } from "@/app/dashboard/actions"
import { ActionForm, inputClass } from "@/components/dashboard/form"

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8">
        <h1 className="mb-6 font-serif text-2xl font-bold">STGC Dashboard</h1>
        <ActionForm action={login} submit="Sign in">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Password</span>
            <input type="password" name="password" required autoFocus autoComplete="current-password" className={inputClass} />
          </label>
        </ActionForm>
      </div>
    </main>
  )
}
