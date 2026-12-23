"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAdmin, signIn, signOut } from "@/lib/auth"
import { getContent, saveContent, saveImage } from "@/lib/content"
import { iconNames, type Content, type IconName, type Settings } from "@/lib/types"

export type State = { error?: string; ok?: string }

const text = (form: FormData, key: string, max = 2000) => String(form.get(key) ?? "").trim().slice(0, max)

function required(form: FormData, key: string, label: string) {
  const value = text(form, key)
  if (!value) throw new Error(`${label} is required.`)
  return value
}

function rows<K extends string>(form: FormData, name: string, keys: readonly K[]): Record<K, string>[] {
  const columns = keys.map((k) => form.getAll(`${name}.${k}`).map((v) => String(v).trim().slice(0, 2000)))
  return (columns[0] ?? [])
    .map((_, i) => Object.fromEntries(keys.map((k, c) => [k, columns[c][i] ?? ""])) as Record<K, string>)
    .filter((row) => keys.some((k) => row[k]))
}

const list = (form: FormData, name: string) => rows(form, name, ["value"]).map((r) => r.value)

function image(form: FormData, key: string) {
  const value = required(form, key, "Image")
  if (!/^(https:\/\/|\/uploads\/)[^\s'"()\\]+$/.test(value)) throw new Error("Image link is not valid.")
  return value
}

function link(form: FormData, key: string) {
  const value = text(form, key)
  if (value && !/^https?:\/\//.test(value)) throw new Error(`${key} link must start with https://`)
  return value
}

function uniqueSlug(title: string, taken: string[]) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item"
  let slug = base
  for (let n = 2; slug === "new" || taken.includes(slug); n++) slug = `${base}-${n}`
  return slug
}

async function update(change: (content: Content) => void): Promise<State> {
  await requireAdmin()
  try {
    const content = structuredClone(await getContent())
    change(content)
    await saveContent(content)
  } catch (e) {
    return { error: (e as Error).message }
  }
  revalidatePath("/", "layout")
  return { ok: "Saved. The website is updated." }
}

export async function login(_: State, form: FormData): Promise<State> {
  if (!(await signIn(String(form.get("password") ?? "")))) {
    await new Promise((resolve) => setTimeout(resolve, 1500))
    return { error: "Wrong password." }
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

export async function saveProject(_: State, form: FormData): Promise<State> {
  const current = text(form, "slug")
  let created = ""
  const state = await update((content) => {
    const title = required(form, "title", "Title")
    const project = {
      slug: current || uniqueSlug(title, content.projects.map((p) => p.slug)),
      title,
      category: required(form, "category", "Category"),
      year: required(form, "year", "Year"),
      location: required(form, "location", "Location"),
      image: image(form, "image"),
      description: required(form, "description", "Description"),
      facts: rows(form, "facts", ["value", "label"]),
      scope: list(form, "scope"),
      challenges: rows(form, "challenges", ["title", "text"]),
      services: form.getAll("services").map(String),
    }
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

export async function saveService(_: State, form: FormData): Promise<State> {
  const current = text(form, "slug")
  let created = ""
  const state = await update((content) => {
    const title = required(form, "title", "Title")
    const icon = text(form, "icon") as IconName
    const service = {
      slug: current || uniqueSlug(title, content.services.map((s) => s.slug)),
      icon: iconNames.includes(icon) ? icon : "wrench",
      title,
      short: required(form, "short", "Short name"),
      image: image(form, "image"),
      summary: required(form, "summary", "Summary"),
      overview: list(form, "overview"),
      scope: rows(form, "scope", ["title", "text"]),
      idealFor: list(form, "idealFor"),
    }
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

export async function saveSettings(_: State, form: FormData): Promise<State> {
  return update((content) => {
    const email = required(form, "email", "Email")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email address is not valid.")
    const whatsapp = required(form, "whatsapp", "WhatsApp number").replace(/\D/g, "")
    if (whatsapp.length < 8) throw new Error("WhatsApp number needs the country code, e.g. 971501234567.")
    const settings: Settings = {
      phone: required(form, "phone", "Phone"),
      phone2: text(form, "phone2"),
      whatsapp,
      email,
      address: required(form, "address", "Address"),
      hours: required(form, "hours", "Working hours"),
      heroBadge: required(form, "heroBadge", "Badge"),
      heroTitle: required(form, "heroTitle", "Headline"),
      heroHighlight: text(form, "heroHighlight"),
      heroTitleEnd: text(form, "heroTitleEnd"),
      heroText: required(form, "heroText", "Intro text"),
      heroImage: image(form, "heroImage"),
      stats: rows(form, "stats", ["value", "label"]),
      facebook: link(form, "facebook"),
      twitter: link(form, "twitter"),
      linkedin: link(form, "linkedin"),
      instagram: link(form, "instagram"),
    }
    content.settings = settings
  })
}

export async function saveLists(_: State, form: FormData): Promise<State> {
  return update((content) => {
    content.testimonials = rows(form, "testimonials", ["quote", "author", "role", "company"])
    content.faqs = rows(form, "faqs", ["q", "a"])
  })
}
