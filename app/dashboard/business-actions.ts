"use server"

import { randomInt } from "node:crypto"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/auth"
import { getCompanies, getDoc, getDocs } from "@/lib/business"
import { docConfig, docTypes, totals, type Company, type Doc, type DocType } from "@/lib/documents"
import { companyRules, docRules, extraRules, itemBlank, itemRules, partyRules, poItemRules, termRules } from "@/lib/rules"
import { deleteRecord, writeRecord } from "@/lib/store"
import { FieldErrors, FormReader } from "@/lib/validate"
import type { State } from "./actions"

const failed = (e: unknown): State => ({
  error: (e as Error).message,
  errors: e instanceof FieldErrors ? e.errors : undefined,
})

function picture(form: FormReader, data: FormData, key: string) {
  const value = String(data.get(key) ?? "")
  if (value && (value.length > 900_000 || !/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value))) {
    form.fail(key, "This image is not valid or too large.")
  }
  return value
}

export async function saveDocument(_: State, data: FormData): Promise<State> {
  await requireAdmin()
  let id = Number(data.get("id")) || 0
  try {
    const [companies, docs] = await Promise.all([getCompanies(), getDocs()])
    const existing = id ? docs.find((d) => d.id === id) : undefined
    if (id && !existing) throw new Error("This document no longer exists.")
    const type = (existing?.type ?? data.get("type")) as DocType
    if (!docTypes.includes(type)) throw new Error("Unknown document type.")
    const config = docConfig[type]
    const company = companies.find((c) => c.id === data.get("companyId"))
    if (!company) throw new Error("Choose a company.")

    const form = new FormReader(data, true)
    const { logo: _l, stamp: _s, signature: _g, terms: _t, id: _i, ...info } = company
    const doc: Doc = {
      id: id || randomInt(1000, 2 ** 31 - 1),
      type,
      companyId: company.id,
      company: info,
      ...form.fields(docRules(type)),
      party: form.fields(partyRules, "party."),
      extra: form.fields(extraRules(type), "extra."),
      items: type === "receipt" ? [] : form.rows("items", type === "po" ? poItemRules : itemRules, itemBlank),
      stamped: data.get("stamped") === "on",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: existing && new Date().toISOString(),
    }

    if (docs.some((d) => d.id !== id && d.type === type && d.companyId === company.id && d.number === doc.number)) {
      form.fail("number", `${config.label} number ${doc.number} is already used for this company.`)
    }
    for (const key of ["dueDate", "validUntil"]) {
      if (doc.extra[key] && doc.extra[key] < doc.date) form.fail(`extra.${key}`, "This cannot be before the document date.")
    }
    if (type !== "receipt" && doc.items.length === 0) form.fail("items.description#0", "Add at least one item.")
    if (type === "invoice" && Number(doc.vat) > 0 && !company.trn) {
      form.fail("vat", "This company has no TRN. Add it under My Companies, or choose No VAT.")
    }
    form.done()
    const sums = totals(doc)
    if (sums.discount > sums.subtotal) form.fail("discount", "The discount is more than the subtotal.")
    else if (sums.total <= 0) form.fail(type === "receipt" ? "amount" : "items.rate#0", "The total must be more than zero.")
    else if (sums.subtotal > 99_999_999_999) form.fail("items.rate#0", "The total is too large. Please check the quantities and prices.")
    else if (sums.balance < 0) form.fail("advance", "The advance is more than the total.")
    form.done()
    await writeRecord(doc.id, doc)
    id = doc.id
  } catch (e) {
    return failed(e)
  }
  revalidatePath("/dashboard", "layout")
  redirect(`/dashboard/documents/${id}`)
}

export async function removeDocument(id: number): Promise<State> {
  await requireAdmin()
  if (!(await getDoc(String(id)))) return { error: "This document no longer exists." }
  try {
    await deleteRecord(id)
  } catch (e) {
    return failed(e)
  }
  revalidatePath("/dashboard", "layout")
  redirect("/dashboard/history")
}

export async function saveCompany(_: State, data: FormData): Promise<State> {
  await requireAdmin()
  try {
    const companies = structuredClone(await getCompanies())
    const id = String(data.get("id") ?? "")
    const index = companies.findIndex((c) => c.id === id)
    if (id && index < 0) throw new Error("This company no longer exists.")
    const form = new FormReader(data, true)
    const company: Company = {
      ...form.fields(companyRules),
      id: id || crypto.randomUUID(),
      logo: picture(form, data, "logo"),
      stamp: picture(form, data, "stamp"),
      signature: picture(form, data, "signature"),
      terms: form.fields(termRules, "terms."),
    }
    form.done()
    if (id) companies[index] = company
    else companies.push(company)
    await writeRecord(2, companies)
  } catch (e) {
    return failed(e)
  }
  revalidatePath("/dashboard", "layout")
  redirect("/dashboard/companies")
}
