import { docConfig, docTypes, type DocType } from "./documents"
import { pageFields, type TextKey } from "./page-text"
import { iconNames } from "./types"
import type { Rule } from "./validate"

const need = (label: string, rest: Omit<Rule, "label" | "required"> = {}): Rule => ({ label, required: true, ...rest })
const may = (label: string, rest: Omit<Rule, "label"> = {}): Rule => ({ label, ...rest })
const long = { max: 2000 }

export const projectRules = {
  title: need("Title", { kind: "name", max: 150 }),
  category: need("Category", { kind: "name", max: 60 }),
  year: need("Year", { kind: "year" }),
  location: need("Location", { kind: "name", max: 80 }),
  image: need("Photo", { kind: "image", max: 1000 }),
  description: need("Short description", { kind: "name", ...long }),
}
export const serviceRules = {
  title: need("Title", { kind: "name", max: 150 }),
  short: need("Short name", { kind: "name", max: 30 }),
  icon: need("Icon", { options: iconNames }),
  image: need("Photo", { kind: "image", max: 1000 }),
  summary: need("Summary", { kind: "name", ...long }),
}
export const settingsRules = {
  phone: need("Main phone", { kind: "phone" }),
  phone2: may("Second phone", { kind: "phone" }),
  whatsapp: need("WhatsApp number", { kind: "whatsapp" }),
  email: need("Email", { kind: "email" }),
  address: need("Address", { kind: "name" }),
  hours: need("Working hours"),
  heroBadge: need("Small badge", { kind: "name", max: 80 }),
  heroTitle: need("Headline (first part)", { kind: "name", max: 150 }),
  heroHighlight: may("Headline (highlighted part)", { max: 150 }),
  heroTitleEnd: may("Headline (last part)", { max: 150 }),
  heroText: need("Intro text", { kind: "name", ...long }),
  heroImage: need("Background photo", { kind: "image", max: 1000 }),
  facebook: may("Facebook", { kind: "url" }),
  twitter: may("Twitter", { kind: "url" }),
  linkedin: may("LinkedIn", { kind: "url" }),
  instagram: may("Instagram", { kind: "url" }),
}
export const pageRules = {
  ...(Object.fromEntries(pageFields.flatMap((s) => s.fields.map(([key, label]) => [key, need(label, long)]))) as Record<TextKey, Rule>),
  whyImage: need("Why STGC photo", { kind: "image", max: 1000 }),
}

export const factRules = { value: need("Number", { max: 30 }), label: need("Label", { kind: "name", max: 60 }) }
export const lineRules = { value: need("Text", { kind: "name", ...long }) }
export const pairRules = { title: need("Heading", { kind: "name", max: 150 }), text: need("Details", { kind: "name", ...long }) }
export const cardRules = { title: need("Title", { max: 150 }), description: need("Text", { kind: "name", ...long }) }
export const testimonialRules = {
  author: need("Name", { kind: "name", max: 80 }),
  role: may("Job title", { kind: "name", max: 80 }),
  company: may("Company", { max: 120 }),
  quote: need("What they said", { kind: "name", ...long }),
}
export const faqRules = { q: need("Question", { kind: "name", ...long }), a: need("Answer", { kind: "name", ...long }) }

export const companyRules = {
  name: need("Company name", { kind: "name", max: 120 }),
  short: need("Short name", { kind: "name", max: 6 }),
  address: need("Address", { kind: "name", max: 200 }),
  phone: need("Phone", { kind: "phone" }),
  email: may("Email", { kind: "email" }),
  website: may("Website", { kind: "website" }),
  trn: may("TRN (VAT number)", { kind: "trn" }),
  bank: may("Bank details", { max: 1000 }),
}
export const termRules = Object.fromEntries(
  docTypes.map((t) => [t, may(`Standard terms: ${docConfig[t].label}`, { max: 10000 })])
) as Record<DocType, Rule>

export const partyRules = {
  name: need("Name", { kind: "name", max: 120 }),
  attention: may("Contact person", { kind: "name", max: 80 }),
  address: may("Address", { kind: "name", max: 200 }),
  phone: may("Phone", { kind: "phone" }),
  email: may("Email", { kind: "email" }),
  trn: may("TRN (VAT number)", { kind: "trn" }),
}
export const itemRules = {
  description: need("Description", { kind: "name", ...long }),
  qty: need("Quantity", { kind: "quantity" }),
  unit: may("Unit", { kind: "name", max: 12 }),
  rate: need("Unit price", { kind: "amount" }),
}
export const poItemRules = { ...itemRules, boq: may("BOQ no.", { max: 20 }) }
export const itemBlank = { qty: "1", unit: "LS" }
export const docRules = (type: DocType) => ({
  number: need("Number", { kind: "code", max: 40 }),
  date: need("Date", { kind: "date" }),
  vat: may("VAT", { kind: "percent" }),
  discount: may("Discount", { kind: "amount" }),
  advance: may("Advance paid", { kind: "amount" }),
  amount: { label: "Amount received", kind: "amount", positive: true, required: type === "receipt" } as Rule,
  notes: may("Notes", { max: 5000 }),
  terms: may("Terms & conditions", { max: 10000 }),
})
export const extraRules = (type: DocType): Record<string, Rule> =>
  Object.fromEntries(docConfig[type].extra.map((e) => [e.key, { label: e.label, kind: e.date ? "date" : e.kind, required: e.required, options: e.options, max: e.area ? 1000 : 200 }]))
