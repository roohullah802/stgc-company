import type { DocumentReference, Firestore } from "firebase-admin/firestore"

// Server only. Every record is one Firestore document in "records", kept as JSON text.
// A document holds at most 1 MB, so longer text continues in "recordParts".
const partSize = 900_000
type Row = { id: number; json: string; parts: number }

let connection: Promise<Firestore> | undefined

async function connect() {
  let account: { project_id?: string; client_email?: string; private_key?: string }
  try {
    account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is not complete. Paste everything from the Firebase key file, from { to }.")
  }
  const { project_id: projectId, client_email: clientEmail, private_key: privateKey } = account
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is not a service account key. In Firebase use Service accounts > Generate new private key.")
  }
  const [{ cert, getApps, initializeApp }, { initializeFirestore }] = await Promise.all([import("firebase-admin/app"), import("firebase-admin/firestore")])
  const app = getApps()[0] ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }), projectId })
  return initializeFirestore(app, { preferRest: true }) // starts faster on Vercel
}

const database = () => (connection ??= connect().catch((e) => {
  connection = undefined
  throw e
}))

async function run<T>(what: string, work: (db: Firestore) => Promise<T>): Promise<T> {
  const db = await database()
  try {
    return await work(db)
  } catch (e) {
    console.error("Firestore:", e)
    const code = (e as { code?: number | string }).code
    const reason =
      code === 5 ? "create the Firestore database in the Firebase console first"
      : code === 7 || code === 16 ? "Firebase refused the key"
      : code === 8 ? "today's free Firebase limit is used up"
      : "Firebase did not answer"
    throw new Error(`Could not ${what}: ${reason}.`)
  }
}

const main = (db: Firestore, id: number) => db.collection("records").doc(String(id))
const extra = (db: Firestore, id: number, parts: number): DocumentReference[] =>
  Array.from({ length: Math.max(0, parts - 1) }, (_, i) => db.collection("recordParts").doc(`${id}-${i + 1}`))

async function open<T>(db: Firestore, row: Row): Promise<T | null> {
  if (row.parts === 1) return JSON.parse(row.json)
  // read all parts at one moment, so a save in between cannot mix old and new text
  return db.runTransaction(async (t) => {
    const now = (await t.get(main(db, row.id))).data() as Row | undefined
    if (!now) return null
    const rest = now.parts > 1 ? await t.getAll(...extra(db, now.id, now.parts)) : []
    return JSON.parse(now.json + rest.map((r) => r.get("json")).join(""))
  }, { readOnly: true })
}

export const readFirestore = <T>(id: number) =>
  run("read data", async (db) => {
    const row = (await main(db, id).get()).data() as Row | undefined
    return row ? open<T>(db, row) : null
  })

export const listFirestore = <T>() =>
  run("read data", async (db) => {
    const { docs } = await db.collection("records").where("id", ">=", 1000).get()
    const all = await Promise.all(docs.map((d) => open<T>(db, d.data() as Row)))
    return all.filter((r): r is Awaited<T> & {} => r !== null) as T[]
  })

export const writeFirestore = (id: number, data: unknown) =>
  run("save", async (db) => {
    // plain letters only (others become \uXXXX), so one character is one byte and a cut never breaks a symbol
    const json = JSON.stringify(data).replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`)
    const parts = Math.max(1, Math.ceil(json.length / partSize))
    const piece = (i: number) => json.slice(i * partSize, (i + 1) * partSize)
    await db.runTransaction(async (t) => {
      const before = (await t.get(main(db, id))).data() as Row | undefined
      t.set(main(db, id), { id, json: piece(0), parts })
      extra(db, id, parts).forEach((ref, i) => t.set(ref, { json: piece(i + 1) }))
      extra(db, id, before?.parts ?? 1).slice(parts - 1).forEach((ref) => t.delete(ref))
    })
  })

export const deleteFirestore = (id: number) =>
  run("delete", async (db) => {
    await db.runTransaction(async (t) => {
      const before = (await t.get(main(db, id))).data() as Row | undefined
      t.delete(main(db, id))
      extra(db, id, before?.parts ?? 1).forEach((ref) => t.delete(ref))
    })
  })
