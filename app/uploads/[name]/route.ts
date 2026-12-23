import { promises as fs } from "node:fs"
import path from "node:path"
import { uploadDir } from "@/lib/content"

const types: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const match = /^[a-f0-9-]+\.(jpg|png|webp)$/.exec(name)
  if (!match) return new Response("Not found", { status: 404 })
  try {
    const bytes = await fs.readFile(path.join(uploadDir, name))
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": types[match[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
