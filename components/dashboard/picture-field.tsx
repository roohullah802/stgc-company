"use client"

import { useState } from "react"
import { useFieldErrors } from "@/components/dashboard/form"
import { fileClass } from "@/components/dashboard/input-class"
import { Button } from "@/components/ui/button"

// Kept inside the private company record, never on a public image address
export function PictureField({ label, name, defaultValue, hint }: { label: string; name: string; defaultValue?: string; hint: string }) {
  const [value, setValue] = useState(defaultValue ?? "")
  const [problem, setError] = useState("")
  const serverError = useFieldErrors()[name]
  const error = problem || serverError

  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    try {
      const bitmap = await createImageBitmap(file)
      const scale = Math.min(1, 420 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement("canvas")
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      setValue(canvas.toDataURL("image/png"))
      setError("")
    } catch {
      setError("Use a JPG, PNG or WebP image.")
    }
    input.value = ""
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      {value && <img src={value} alt="" className="h-24 max-w-full rounded bg-white object-contain p-2" />}
      <input type="hidden" name={name} value={value} />
      <input type="file" aria-label={label} accept="image/jpeg,image/png,image/webp" onChange={(e) => choose(e.currentTarget)} className={fileClass} />
      {value && <Button type="button" variant="ghost" size="sm" onClick={() => setValue("")}>Remove</Button>}
      <p className={error ? "text-xs text-red-400" : "text-xs text-muted-foreground"}>{error || hint}</p>
    </div>
  )
}
