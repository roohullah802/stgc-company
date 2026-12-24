import { promises as fs } from "node:fs"
import path from "node:path"
import { deleteFirestore, listFirestore, readFirestore, writeFirestore } from "./firestore"

// Server only. Each record is saved in Firebase, or in Supabase, or as a JSON file on this computer: the first one that is set up.
// 1 = public website content, 2 = companies, 1000 and up = invoices and other documents
export const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "")
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
export const useSupabase = Boolean(supabaseUrl && key)
const useFirebase = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT?.trim())
export const useOnline = useFirebase || useSupabase
export const dataDir = process.env.DATA_DIR || path.join(process.cwd(), "data")

export function supabase(endpoint: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  headers.set("apikey", key!)
  if (!key!.startsWith("sb_")) headers.set("Authorization", `Bearer ${key}`)
  return fetch(`${supabaseUrl}${endpoint}`, { ...init, headers, cache: "no-store" })
}

function assertWritable() {
  if (!useFirebase && !useSupabase && process.env.VERCEL) {
    throw new Error("The database is not set up. Add FIREBASE_SERVICE_ACCOUNT in Vercel.")
  }
}

const file = (id: number) => path.join(dataDir, id === 1 ? "content.json" : `record-${id}.json`)

async function check(res: Response, what: string) {
  if (!res.ok) throw new Error(`Could not ${what} (Supabase ${res.status})`)
  return res
}

export async function readRecord<T>(id: number): Promise<T | null> {
  if (useFirebase) return readFirestore<T>(id)
  if (useSupabase) {
    const res = await check(await supabase(`/rest/v1/site_content?id=eq.${id}&select=data`), "read data")
    return (await res.json())[0]?.data ?? null
  }
  try {
    return JSON.parse(await fs.readFile(file(id), "utf8"))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null
    throw e
  }
}

export async function writeRecord(id: number, data: unknown) {
  assertWritable()
  if (useFirebase) return writeFirestore(id, data)
  if (useSupabase) {
    await check(await supabase("/rest/v1/site_content", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ id, data }),
    }), "save")
    return
  }
  await fs.mkdir(dataDir, { recursive: true })
  await fs.writeFile(`${file(id)}.tmp`, JSON.stringify(data, null, 2))
  await fs.rename(`${file(id)}.tmp`, file(id))
}

export async function deleteRecord(id: number) {
  assertWritable()
  if (useFirebase) return deleteFirestore(id)
  if (useSupabase) await check(await supabase(`/rest/v1/site_content?id=eq.${id}`, { method: "DELETE" }), "delete")
  else await fs.rm(file(id), { force: true })
}

export async function listRecords<T>(): Promise<T[]> {
  if (useFirebase) return listFirestore<T>()
  if (useSupabase) {
    const all: T[] = []
    for (;;) {
      const res = await check(await supabase(`/rest/v1/site_content?id=gte.1000&select=data&order=id&limit=500&offset=${all.length}`), "read data")
      const page = await res.json()
      all.push(...page.map((r: { data: T }) => r.data))
      if (page.length === 0) return all
    }
  }
  const names = await fs.readdir(dataDir).catch(() => [] as string[])
  const ids = names.map((n) => Number(/^record-(\d+)\.json$/.exec(n)?.[1])).filter((id) => id >= 1000)
  return (await Promise.all(ids.map((id) => readRecord<T>(id)))).filter((r): r is Awaited<T> & {} => r !== null) as T[]
}
