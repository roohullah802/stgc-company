"use client"

import { startTransition, useActionState, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { removeItem, uploadImage, type State } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"

export const inputClass =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"

export function ActionForm({
  action,
  submit,
  children,
}: {
  action: (state: State, form: FormData) => Promise<State>
  submit: string
  children: React.ReactNode
}) {
  const [state, run, pending] = useActionState(action, {})
  const [busy, setBusy] = useState(false)

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        const form = e.currentTarget
        if (form.querySelector('[data-uploading="true"]')) return setBusy(true)
        setBusy(false)
        const data = new FormData(form)
        startTransition(() => run(data))
      }}
    >
      {children}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-4 border-t border-border bg-background py-4">
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Saving..." : submit}</Button>
        <p role="status" className={state.error || busy ? "text-sm text-red-400" : "text-sm text-green-400"}>
          {busy ? "Wait for the image to finish uploading, then save again." : (state.error ?? state.ok)}
        </p>
      </div>
    </form>
  )
}

export function Field({
  label,
  name,
  defaultValue,
  hint,
  area,
  required = true,
}: {
  label: string
  name: string
  defaultValue?: string
  hint?: string
  area?: boolean
  required?: boolean
}) {
  const props = { name, defaultValue, required, className: inputClass }
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {area ? <textarea rows={3} {...props} /> : <input {...props} />}
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

// shrink photos in the browser so uploads stay small and pages load fast
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext("2d")!
  context.fillStyle = "#fff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
  if (!blob) throw new Error("Could not process this image.")
  return new File([blob], "photo.jpg", { type: "image/jpeg" })
}

export function ImageField({ label, name, defaultValue = "" }: { label: string; name: string; defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState("")

  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    setUploading(true)
    setError("")
    try {
      const data = new FormData()
      data.set("file", await shrink(file))
      const result = await uploadImage(data)
      if (result.url) setUrl(result.url)
      else setError(result.error ?? "Upload failed.")
    } catch {
      setError("Upload failed. Use a JPG, PNG or WebP photo.")
    } finally {
      setUploading(false)
      input.value = ""
    }
  }

  return (
    <div className="space-y-2" data-uploading={uploading}>
      <span className="block text-sm font-medium">{label}</span>
      {url && <img src={url} alt="" className="h-40 rounded-lg border border-border object-cover" />}
      <input type="hidden" name={name} value={url} />
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => choose(e.currentTarget)}
        className="block text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:font-medium file:text-primary-foreground"
      />
      {uploading && <p className="text-sm text-primary">Uploading...</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  )
}

export function Rows({
  label,
  name,
  fields,
  initial,
}: {
  label: string
  name: string
  fields: { key: string; label: string; area?: boolean }[]
  initial: Record<string, string>[]
}) {
  const [rows, setRows] = useState(() => initial.map((values, id) => ({ id, values })))
  const add = () => setRows((r) => [...r, { id: Math.max(-1, ...r.map((x) => x.id)) + 1, values: {} }])

  return (
    <fieldset className="space-y-3 rounded-xl border border-border p-4">
      <legend className="px-2 text-sm font-medium">{label}</legend>
      {rows.map((row) => (
        <div key={row.id} className="flex items-start gap-2">
          <div className="grid flex-1 gap-2 sm:grid-cols-2">
            {fields.map((f) => {
              const props = {
                name: `${name}.${f.key}`,
                defaultValue: row.values[f.key],
                placeholder: f.label,
                "aria-label": f.label,
                className: inputClass,
              }
              return f.area ? <textarea key={f.key} rows={2} {...props} className={`${inputClass} sm:col-span-2`} /> : <input key={f.key} {...props} />
            })}
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label="Remove row" onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}>
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={add}><Plus /> Add</Button>
    </fieldset>
  )
}

export function DeleteButton({ kind, slug, title }: { kind: "projects" | "services"; slug: string; title: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={pending}
      aria-label={`Delete ${title}`}
      onClick={async () => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
        setPending(true)
        const result = await removeItem(kind, slug)
        if (result.error) alert(result.error)
        router.refresh()
        setPending(false)
      }}
    >
      <Trash2 className="text-red-400" />
    </Button>
  )
}
