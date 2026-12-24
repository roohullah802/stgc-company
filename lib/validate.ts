// Field checks shared by the browser (messages while typing) and the server (final check)
export type Kind =
  | "text" | "name" | "code" | "phone" | "whatsapp" | "email" | "url" | "website" | "image"
  | "amount" | "quantity" | "percent" | "year" | "trn" | "date"
export type Rule = {
  label: string
  kind?: Kind
  required?: boolean
  positive?: boolean
  max?: number
  options?: readonly string[]
  latin?: boolean
}

const decimals: Partial<Record<Kind, number>> = { amount: 2, percent: 2, quantity: 3 }
const digitsOnly: Partial<Record<Kind, number>> = { year: 4, trn: 15, whatsapp: 15 }

export const isNumeric = (kind?: Kind) => Boolean(kind && (kind in decimals || kind in digitsOnly))

/** Removes characters that can never be valid in this kind of field. */
export function clean(value: string, kind?: Kind): { value: string; problem?: string } {
  if (kind && kind in digitsOnly) {
    const digits = value.replace(/[\s+-]/g, "")
    const kept = digits.replace(/\D/g, "")
    const limit = digitsOnly[kind]!
    if (kept !== digits) return { value: kept.slice(0, limit), problem: "Only numbers are allowed here." }
    return { value: kept.slice(0, limit), problem: kept.length > limit ? `Maximum ${limit} digits.` : undefined }
  }
  if (kind && kind in decimals) {
    const plain = value.replace(/[,\s]/g, "")
    const kept = plain.replace(/[^\d.]/g, "")
    const [whole, ...rest] = kept.split(".")
    const places = decimals[kind]!
    const result = rest.length ? `${whole}.${rest.join("").slice(0, places)}` : whole
    if (kept !== plain) return { value: result, problem: "Only numbers are allowed here, e.g. 1500.50" }
    if (result !== kept) return { value: result, problem: `Use one decimal point and up to ${places} decimals.` }
    return { value: result }
  }
  if (kind === "phone") {
    const kept = value.replace(/[^\d+() -]/g, "")
    return { value: kept, problem: kept !== value ? "Only a phone number is allowed here, e.g. +971 50 123 4567" : undefined }
  }
  return { value }
}

/** Returns a message when the value is wrong, otherwise null. */
export function check(raw: string, rule: Rule): string | null {
  const value = raw.trim()
  const { label, kind = "text", max = 300 } = rule
  if (!value) return rule.required ? `${label} is required.` : null
  if (value.length > max) return `${label} is too long (maximum ${max} characters).`
  if (rule.options && !rule.options.includes(value)) return "Choose one of the options."
  // the PDF font only has Latin letters
  if (rule.latin && /[^\n\t\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC\u2122]/.test(value)) {
    return "Use English letters only: other scripts and emoji cannot be printed in the PDF."
  }
  const number = Number(value)
  switch (kind) {
    case "name":
      return /\p{L}/u.test(value) ? null : `${label} must contain letters, not only numbers or symbols.`
    case "code":
      return /^[A-Za-z0-9][A-Za-z0-9 ./_-]*$/.test(value) && /\d/.test(value) ? null : `${label} needs at least one number, and only letters, numbers, - / . _`
    case "phone": {
      const count = value.replace(/\D/g, "").length
      return /^\+?[\d() -]+$/.test(value) && count >= 7 && count <= 15 ? null : "Enter a valid phone number, e.g. +971 50 123 4567"
    }
    case "whatsapp":
      return /^[1-9]\d{8,14}$/.test(value) ? null : "Enter the number with country code, digits only, e.g. 971501234567"
    case "email":
      return /^[^\s@,;<>()]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(value) ? null : "Enter a valid email address, e.g. name@company.com"
    case "url":
      return /^https?:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+([/?#]\S*)?$/.test(value) ? null : "Enter a full link that starts with https://"
    case "website":
      return /^(https?:\/\/)?[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(\/\S*)?$/.test(value) ? null : "Enter a valid website, e.g. www.company.com"
    case "image":
      return /^(https:\/\/|\/uploads\/)[^\s'"()\\]+$/.test(value) ? null : "Upload a photo."
    case "amount":
      if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return "Enter a number, e.g. 1500 or 1500.50"
      return rule.positive && number <= 0 ? `${label} must be more than zero.` : null
    case "quantity":
      if (!/^\d{1,9}(\.\d{1,3})?$/.test(value)) return "Enter a number, e.g. 1 or 2.5"
      return number > 0 ? null : `${label} must be more than zero.`
    case "percent":
      return /^\d{1,3}(\.\d{1,2})?$/.test(value) && number <= 100 ? null : "Enter a percentage from 0 to 100."
    case "year":
      return /^\d{4}$/.test(value) && number >= 1990 && number <= 2100 ? null : "Enter a 4-digit year, e.g. 2026"
    case "trn":
      return /^\d{15}$/.test(value) ? null : `A TRN has exactly 15 digits (you entered ${value.replace(/\D/g, "").length}).`
    case "date": {
      const time = Date.parse(`${value}T00:00:00Z`)
      const real = /^20\d{2}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(time) && new Date(time).toISOString().startsWith(value)
      return real ? null : "Enter a valid date."
    }
    default:
      return null
  }
}

export type Errors = Record<string, string>
export class FieldErrors extends Error {
  constructor(public errors: Errors) {
    super("Please correct the highlighted fields.")
  }
}

/** Reads a submitted form on the server and collects a message for every wrong field. */
export class FormReader {
  errors: Errors = {}
  constructor(private form: FormData, private latin = false) {}

  private value(raw: FormDataEntryValue | null | undefined, rule: Rule, key: string) {
    let value = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : ""
    if (rule.kind === "amount" || rule.kind === "quantity" || rule.kind === "percent") value = value.replace(/,/g, "")
    const problem = check(value, { ...rule, latin: this.latin })
    if (problem) this.errors[key] = problem
    return value
  }

  fields<K extends string>(rules: Record<K, Rule>, prefix = ""): Record<K, string> {
    const entries = (Object.keys(rules) as K[]).map((k) => [k, this.value(this.form.get(prefix + k), rules[k], prefix + k)])
    return Object.fromEntries(entries)
  }

  /** Rows that still only hold their starting values are ignored. */
  rows<K extends string>(name: string, rules: Record<K, Rule>, blank: Partial<Record<K, string>> = {}): Record<K, string>[] {
    const keys = Object.keys(rules) as K[]
    const columns = keys.map((k) => this.form.getAll(`${name}.${k}`))
    const result: Record<K, string>[] = []
    columns[0].forEach((_, i) => {
      if (keys.every((k, c) => [blank[k] ?? "", ""].includes(String(columns[c][i] ?? "").trim()))) return
      result.push(Object.fromEntries(keys.map((k, c) => [k, this.value(columns[c][i], rules[k], `${name}.${k}#${i}`)])) as Record<K, string>)
    })
    if (result.length > 50) this.fail(`${name}.${keys[0]}#0`, "Too many rows (maximum 50).")
    return result
  }

  fail(key: string, message: string) {
    this.errors[key] ??= message
  }

  done() {
    if (Object.keys(this.errors).length > 0) throw new FieldErrors(this.errors)
  }
}
