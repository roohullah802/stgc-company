"use client"

import { fileClass, inputClass } from "@/components/dashboard/input-class"
import { createContext, startTransition, useActionState, useCallback, useContext, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, Plus, Trash2 } from "lucide-react"
import { removeItem, uploadImage, type State } from "@/app/dashboard/actions"
import { Button } from "@/components/ui/button"
import { check, clean, isNumeric, type Errors, type Rule } from "@/lib/validate"

const FormContext = createContext<{
  errors: Errors
  latin: boolean
  setError: (key: string, message: string | null) => void
  clearRows: (name: string) => void
}>({ errors: {}, latin: false, setError: () => {}, clearRows: () => {} })

export const useFieldErrors = () => useContext(FormContext).errors

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
const controls = (root: ParentNode) => [...root.querySelectorAll<Control>("[data-rule]")]

function findErrors(form: HTMLFormElement) {
  const errors: Errors = {}
  for (const control of controls(form)) {
    const row = control.closest("[data-row]")
    if (row && controls(row).every((c) => [c.dataset.blank, ""].includes(c.value.trim()))) continue
    const problem = check(control.value, JSON.parse(control.dataset.rule!))
    if (problem) errors[control.dataset.key!] = problem
  }
  return errors
}

export function ActionForm({
  action,
  submit,
  latin = false,
  footer,
  children,
}: {
  action: (state: State, form: FormData) => Promise<State>
  submit: string
  latin?: boolean
  footer?: React.ReactNode
  children: React.ReactNode
}) {
  const [state, run, pending] = useActionState(action, {})
  const [errors, setErrors] = useState<Errors>({})
  const [notice, setNotice] = useState<{ bad: boolean; text: string }>()
  const ref = useRef<HTMLFormElement>(null)

  const showFirst = useCallback((found: Errors) => {
    const first = controls(ref.current!).find((c) => found[c.dataset.key!])
    if (!first) return
    if (first.type === "hidden") first.parentElement?.scrollIntoView({ block: "center" })
    else {
      first.focus({ preventScroll: true })
      first.scrollIntoView({ block: "center" })
    }
  }, [])

  // messages that came back from the server
  useEffect(() => {
    setErrors(state.errors ?? {})
    if (state.errors) showFirst(state.errors)
    setNotice(state.error ? { bad: true, text: state.error } : state.ok ? { bad: false, text: state.ok } : undefined)
  }, [state, showFirst])

  const setError = useCallback((key: string, message: string | null) => {
    setErrors((current) => {
      if ((current[key] ?? null) === message) return current
      const { [key]: _, ...rest } = current
      return message ? { ...rest, [key]: message } : rest
    })
  }, [])
  const clearRows = useCallback((name: string) => {
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !key.startsWith(`${name}.`))))
  }, [])

  return (
    <FormContext.Provider value={{ errors, latin, setError, clearRows }}>
      <form
        ref={ref}
        noValidate
        className="space-y-6"
        onInput={() => notice && setNotice(undefined)}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          if (form.querySelector('[data-uploading="true"]')) {
            return setNotice({ bad: true, text: "Wait for the image to finish uploading, then save again." })
          }
          const found = findErrors(form)
          setErrors(found)
          const count = Object.keys(found).length
          if (count) {
            showFirst(found)
            return setNotice({ bad: true, text: count === 1 ? "Please correct the highlighted field." : `Please correct the ${count} highlighted fields.` })
          }
          const data = new FormData(form)
          startTransition(() => run(data))
        }}
      >
        {children}
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border bg-background py-4 [@media(max-height:500px)]:static">
          <Button type="submit" size="lg" disabled={pending}>{pending ? "Please wait..." : submit}</Button>
          <p role="status" className={`flex flex-1 items-center gap-2 text-sm ${notice?.bad ? "text-red-400" : "text-green-400"}`}>
            {notice && (notice.bad ? <AlertCircle className="size-4 shrink-0" /> : <CheckCircle2 className="size-4 shrink-0" />)}
            {notice?.text}
          </p>
          {footer}
        </div>
      </form>
    </FormContext.Provider>
  )
}

function Message({ id, text }: { id: string; text?: string }) {
  if (!text) return null
  return (
    <span id={id} role="alert" className="flex items-start gap-1.5 text-xs text-red-400">
      <AlertCircle className="mt-px size-3.5 shrink-0" />
      {text}
    </span>
  )
}

export function Field({
  name,
  rule: baseRule,
  index,
  defaultValue = "",
  blank,
  hint,
  area,
  rows = 3,
  type,
  list,
  autoFocus,
  options,
  labelClass = "",
  className = "",
  onValue,
}: {
  name: string
  rule: Rule
  index?: number
  defaultValue?: string
  blank?: string
  hint?: string
  area?: boolean
  rows?: number
  type?: "password"
  list?: string
  autoFocus?: boolean
  options?: { value: string; label: string }[]
  labelClass?: string
  className?: string
  onValue?: (value: string) => void
}) {
  const { errors, latin, setError } = useContext(FormContext)
  const rule = { ...baseRule, latin }
  const key = index === undefined ? name : `${name}#${index}`
  const error = errors[key]
  const messageId = `${key}-message`
  const choices = options ?? baseRule.options?.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))

  const props = {
    name,
    defaultValue,
    list,
    autoFocus,
    "data-rule": JSON.stringify(rule),
    "data-key": key,
    "data-blank": blank ?? "",
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? messageId : undefined,
    "aria-required": rule.required,
    className: `${inputClass} ${isNumeric(rule.kind) ? "tabular-nums" : ""} ${rule.kind === "date" ? "[color-scheme:dark]" : ""}`,
    onInput: (e: React.FormEvent<Control>) => {
      const control = e.currentTarget
      const result = clean(control.value, rule.kind)
      if (result.value !== control.value) {
        const caret = control instanceof HTMLSelectElement ? null : control.selectionStart
        const removed = control.value.length - result.value.length
        control.value = result.value
        if (caret !== null && control instanceof HTMLInputElement) control.setSelectionRange(Math.max(0, caret - removed), Math.max(0, caret - removed))
      }
      // while typing: explain blocked characters at once, and clear a message as soon as it is fixed
      if (result.problem) setError(key, result.problem)
      else if (error) setError(key, check(control.value, rule))
      onValue?.(control.value)
    },
    onBlur: (e: React.FocusEvent<Control>) => {
      if (e.currentTarget.value.trim()) setError(key, check(e.currentTarget.value, rule))
    },
  }

  return (
    <label className={`block space-y-1.5 ${className}`}>
      <span className={`block text-sm font-medium ${labelClass}`}>
        {rule.label}
        {rule.required && <span className="text-primary" aria-hidden> *</span>}
      </span>
      {choices ? (
        <select {...props}>
          {!rule.required && !choices.some((c) => c.value === "") && <option value="">Not specified</option>}
          {choices.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      ) : area ? (
        <textarea rows={rows} {...props} />
      ) : (
        <input
          type={type ?? (rule.kind === "date" ? "date" : "text")}
          inputMode={isNumeric(rule.kind) ? (rule.kind === "amount" || rule.kind === "quantity" || rule.kind === "percent" ? "decimal" : "numeric") : rule.kind === "phone" ? "tel" : rule.kind === "email" ? "email" : undefined}
          autoComplete={type === "password" ? "current-password" : "off"}
          {...props}
        />
      )}
      <Message id={messageId} text={error} />
      {hint && !error && <span className="block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function Card({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card/60">
      <header className="border-b border-border px-5 py-4">
        <h2 className="font-serif text-lg font-bold">{title}</h2>
        {text && <p className="text-sm text-muted-foreground">{text}</p>}
      </header>
      <div className="space-y-5 p-5">{children}</div>
    </section>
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

export function ImageField({ name, rule, defaultValue = "" }: { name: string; rule: Rule; defaultValue?: string }) {
  const { errors, setError } = useContext(FormContext)
  const [url, setUrl] = useState(defaultValue)
  const [uploading, setUploading] = useState(false)

  async function choose(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    setUploading(true)
    setError(name, null)
    try {
      const data = new FormData()
      data.set("file", await shrink(file))
      const result = await uploadImage(data)
      if (result.url) setUrl(result.url)
      else setError(name, result.error ?? "Upload failed.")
    } catch {
      setError(name, "Upload failed. Use a JPG, PNG or WebP photo.")
    } finally {
      setUploading(false)
      input.value = ""
    }
  }

  return (
    <div className="space-y-2" data-uploading={uploading}>
      <span className="block text-sm font-medium">
        {rule.label}
        {rule.required && <span className="text-primary" aria-hidden> *</span>}
      </span>
      {url && <img src={url} alt="" className="h-40 max-w-full rounded-lg border border-border object-cover" />}
      <input type="hidden" name={name} value={url} data-rule={JSON.stringify(rule)} data-key={name} />
      <input
        type="file"
        aria-label={rule.label}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => choose(e.currentTarget)}
        className={fileClass}
      />
      {uploading && <p className="text-sm text-primary">Uploading...</p>}
      <Message id={`${name}-message`} text={errors[name]} />
    </div>
  )
}

export function useRows(name: string, initial: Record<string, string>[], blank: Record<string, string> = {}) {
  const { clearRows } = useContext(FormContext)
  const [rows, setRows] = useState(() => initial.map((values, id) => ({ id, values })))
  return {
    rows,
    add: () => setRows((r) => [...r, { id: Math.max(-1, ...r.map((x) => x.id)) + 1, values: blank }]),
    remove: (id: number) => {
      clearRows(name)
      setRows((r) => r.filter((x) => x.id !== id))
    },
  }
}

export function Rows({
  label,
  name,
  rules,
  area = [],
  initial,
}: {
  label: string
  name: string
  rules: Record<string, Rule>
  area?: string[]
  initial: Record<string, string>[]
}) {
  const { rows, add, remove } = useRows(name, initial)
  return (
    <fieldset className="min-w-0 space-y-3 rounded-xl border border-border p-4">
      <legend className="px-2 text-sm font-medium">{label}</legend>
      {rows.map((row, i) => (
        <div key={row.id} data-row className="flex items-start gap-2 border-b border-border/60 pb-4">
          <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
            {Object.entries(rules).map(([key, rule]) => (
              <Field key={key} name={`${name}.${key}`} rule={rule} index={i} defaultValue={row.values[key]} area={area.includes(key)} rows={2} labelClass="text-xs text-muted-foreground" className={area.includes(key) || Object.keys(rules).length === 1 ? "sm:col-span-2" : ""} />
            ))}
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove row ${i + 1}`} onClick={() => remove(row.id)}><Trash2 /></Button>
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
