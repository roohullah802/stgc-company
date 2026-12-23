import { promises as fs } from "node:fs"
import path from "node:path"
import { cache } from "react"
import defaults from "./default-content.json"
import type { Content } from "./types"

// Server only. Uses Supabase when its keys are set, otherwise local files in ./data
const url = process.env.SUPABASE_URL?.replace(/\/$/, "")
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
const useSupabase = Boolean(url && key)

const dataDir = path.join(process.cwd(), "data")
export const uploadDir = path.join(dataDir, "uploads")
const file = path.join(dataDir, "content.json")

function supabase(endpoint: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  headers.set("apikey", key!)
  if (!key!.startsWith("sb_")) headers.set("Authorization", `Bearer ${key}`)
  return fetch(`${url}${endpoint}`, { ...init, headers, cache: "no-store" })
}

function assertWritable() {
  if (!useSupabase && process.env.VERCEL) {
    throw new Error("Storage is not set up. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.")
  }
}

async function load(): Promise<Content> {
  if (useSupabase) {
    const res = await supabase("/rest/v1/site_content?id=eq.1&select=data")
    if (!res.ok) throw new Error(`Could not read content from Supabase (${res.status})`)
    const rows = await res.json()
    return rows[0]?.data ?? (defaults as Content)
  }
  try {
    return JSON.parse(await fs.readFile(file, "utf8"))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return defaults as Content
    throw e
  }
}

export const getContent = cache(load)

export async function saveContent(content: Content) {
  assertWritable()
  if (useSupabase) {
    const res = await supabase("/rest/v1/site_content", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ id: 1, data: content }),
    })
    if (!res.ok) throw new Error(`Could not save to Supabase (${res.status})`)
    return
  }
  await fs.mkdir(dataDir, { recursive: true })
  await fs.writeFile(`${file}.tmp`, JSON.stringify(content, null, 2))
  await fs.rename(`${file}.tmp`, file)
}

function imageType(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" }
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return { ext: "png", mime: "image/png" }
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" }
  return null
}

export async function saveImage(upload: File): Promise<string> {
  assertWritable()
  if (upload.size > 4_000_000) throw new Error("Image is too large (max 4 MB).")
  const bytes = Buffer.from(await upload.arrayBuffer())
  const type = imageType(bytes)
  if (!type) throw new Error("Only JPG, PNG or WebP images are allowed.")
  const name = `${crypto.randomUUID()}.${type.ext}`
  if (useSupabase) {
    const res = await supabase(`/storage/v1/object/uploads/${name}`, {
      method: "POST",
      headers: { "Content-Type": type.mime },
      body: new Uint8Array(bytes),
    })
    if (!res.ok) throw new Error(`Could not upload the image (${res.status})`)
    return `${url}/storage/v1/object/public/uploads/${name}`
  }
  await fs.mkdir(uploadDir, { recursive: true })
  await fs.writeFile(path.join(uploadDir, name), bytes)
  return `/uploads/${name}`
}
