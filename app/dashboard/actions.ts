"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { minPassword, password, requireAdmin, signIn, signOut } from "@/lib/auth"
import { clerkMode } from "@/lib/clerk-config"
import { getFreshContent, saveContent, saveImage } from "@/lib/content"
import {
  cardRules, factRules, faqRules, lineRules, pageRules, pairRules, projectRules, serviceRules, settingsRules, testimonialRules,
} from "@/lib/rules"
import type { Content, IconName } from "@/lib/types"
import { FieldErrors, FormReader, type Errors } from "@/lib/validate"

export type State = { error?: string; ok?: string; errors?: Errors }

const slugOf = (form: FormData) => String(form.get("slug") ?? "")
const list = (form: FormReader, name: string) => form.rows(name, lineRules).map((r) => r.value)

function uniqueSlug(title: string, taken: string[]) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item"
  let slug = base
  for (let n = 2; slug === "new" || taken.includes(slug); n++) slug = `${base}-${n}`
  return slug
}

async function update(change: (content: Content) => void): Promise<State> {
  await requireAdmin()
  try {
    const content = structuredClone(await getFreshContent())
    change(content)
    await saveContent(content)
  } catch (e) {
    return { error: (e as Error).message, errors: e instanceof FieldErrors ? e.errors : undefined }
  }
  revalidatePath("/", "layout")
  return { ok: "Saved. The website is updated." }
}

export async function login(_: State, form: FormData): Promise<State> {
  if (clerkMode) return { error: "Sign in with Clerk. Reload this page." }
  if (!password()) {
    return { error: `ADMIN_PASSWORD is missing or too short. Use at least ${minPassword} characters, then restart the app.` }
  }
  if (!(await signIn(String(form.get("password") ?? "")))) {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    return { error: "Wrong password.", errors: { password: "This password is not correct." } }
  }
  redirect("/dashboard")
}

export async function logout() {
  await signOut()
  redirect("/dashboard/login")
}

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin()
  const file = form.get("file")
  if (!(file instanceof File)) return { error: "No file selected." }
  try {
    return { url: await saveImage(file) }
  } catch (e) {
    return { error: (e as Error).message }
  }
}

export async function saveProject(_: State, data: FormData): Promise<State> {
  const current = slugOf(data)
  let created = ""
  const state = await update((content) => {
    const form = new FormReader(data)
    const fields = form.fields(projectRules)
    const project = {
      ...fields,
      slug: current || uniqueSlug(fields.title, content.projects.map((p) => p.slug)),
      facts: form.rows("facts", factRules),
      scope: list(form, "scope"),
      challenges: form.rows("challenges", pairRules),
      services: content.services.map((s) => s.slug).filter((slug) => data.getAll("services").includes(slug)),
    }
    form.done()
    const index = content.projects.findIndex((p) => p.slug === current)
    if (current && index < 0) throw new Error("This project no longer exists.")
    if (current) content.projects[index] = project
    else {
      content.projects.unshift(project)
      created = project.slug
    }
  })
  if (state.ok && created) redirect("/dashboard/projects")
  return state
}

export async function saveService(_: State, data: FormData): Promise<State> {
  const current = slugOf(data)
  let created = ""
  const state = await update((content) => {
    const form = new FormReader(data)
    const fields = form.fields(serviceRules)
    const service = {
      ...fields,
      icon: fields.icon as IconName,
      slug: current || uniqueSlug(fields.title, content.services.map((s) => s.slug)),
      overview: list(form, "overview"),
      scope: form.rows("scope", pairRules),
      idealFor: list(form, "idealFor"),
    }
    form.done()
    const index = content.services.findIndex((s) => s.slug === current)
    if (current && index < 0) throw new Error("This service no longer exists.")
    if (current) content.services[index] = service
    else {
      content.services.push(service)
      created = service.slug
    }
  })
  if (state.ok && created) redirect("/dashboard/services")
  return state
}

export async function removeItem(kind: "projects" | "services", slug: string): Promise<State> {
  return update((content) => {
    if (kind === "projects") content.projects = content.projects.filter((p) => p.slug !== slug)
    else {
      content.services = content.services.filter((s) => s.slug !== slug)
      content.projects.forEach((p) => (p.services = p.services.filter((s) => s !== slug)))
    }
  })
}

export async function saveSettings(_: State, data: FormData): Promise<State> {
  return update((content) => {
    const form = new FormReader(data)
    content.settings = { ...form.fields(settingsRules), stats: form.rows("stats", factRules) }
    form.done()
  })
}

export async function saveLists(_: State, data: FormData): Promise<State> {
  return update((content) => {
    const form = new FormReader(data)
    content.testimonials = form.rows("testimonials", testimonialRules)
    content.faqs = form.rows("faqs", faqRules)
    form.done()
  })
}

export async function savePage(_: State, data: FormData): Promise<State> {
  return update((content) => {
    const form = new FormReader(data)
    content.page = {
      ...form.fields(pageRules),
      features: form.rows("features", cardRules),
      models: form.rows("models", cardRules),
      steps: form.rows("steps", cardRules),
    }
    form.done()
  })
}
