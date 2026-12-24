export const docTypes = ["invoice", "po", "estimate", "receipt"] as const
export type DocType = (typeof docTypes)[number]

export type CompanyInfo = {
  name: string
  short: string
  address: string
  phone: string
  email: string
  website: string
  trn: string
  bank: string
}
export type Company = CompanyInfo & {
  id: string
  logo: string
  stamp: string
  signature: string
  terms: Record<DocType, string>
}
export type Item = { description: string; qty: string; unit: string; rate: string; boq?: string } // boq: purchase orders only
export type Party = { name: string; attention: string; address: string; phone: string; email: string; trn: string }
export type Doc = {
  id: number
  type: DocType
  companyId: string
  company: CompanyInfo // copied when saved, so old documents keep the details they were issued with
  number: string
  date: string
  party: Party
  extra: Record<string, string>
  items: Item[]
  vat: string
  discount: string
  advance: string
  amount: string // receipts only
  notes: string
  terms: string
  stamped: boolean
  createdAt: string
  updatedAt?: string // set when the document is edited
}

// card: where the field sits in the form. initial: suggested text for a new document
type Extra = {
  key: string; label: string; date?: true; area?: true; required?: true; options?: string[]; kind?: "name" | "code"
  card?: "conditions" | "sign"; initial?: string; hint?: string
}
export const docConfig: Record<
  DocType,
  { label: string; title: string; prefix: string; party: string; signLeft: string; signRight: string; extra: Extra[] }
> = {
  invoice: {
    label: "Invoice", title: "INVOICE", prefix: "INV-", party: "Bill To",
    signLeft: "Receiver's Signature", signRight: "Authorised Signatory",
    extra: [
      { key: "dueDate", label: "Due date", date: true },
      { key: "poNumber", label: "PO / LPO number", kind: "code" },
      { key: "project", label: "Project" },
    ],
  },
  po: {
    label: "Purchase Order", title: "PURCHASE ORDER", prefix: "PO-", party: "Supplier",
    signLeft: "Accepted By (Supplier)", signRight: "Authorised Signatory",
    extra: [
      { key: "scope", label: "Scope of works", hint: "A short title, e.g. Demolition works" },
      { key: "refNo", label: "Our reference number" },
      { key: "quotation", label: "Supplier quotation ref." },
      { key: "quotationDate", label: "Quotation date", date: true },
      { key: "project", label: "Project name" },
      { key: "projectNo", label: "Project number" },
      { key: "siteContact", label: "Site contact", hint: "Name and phone number" },
      { key: "startDate", label: "Commencement date", date: true, card: "conditions" },
      { key: "period", label: "Execution period", card: "conditions", hint: "e.g. 10 working days" },
      { key: "payment", label: "Payment terms", area: true, card: "conditions", initial: "50% advance payment, 30% progress payment, 20% payment after work completion." },
      { key: "penalties", label: "Penalties", area: true, card: "conditions", initial: "1% per day, up to a maximum of 10% of the order value, for delay of the work on site or quality issues." },
      { key: "warranties", label: "Warranties", area: true, card: "conditions", initial: "The Supplier gives a warranty of one (1) year after handing over for any defects in the goods or services supplied." },
      { key: "acceptance", label: "Acceptance note", area: true, card: "conditions", hint: "Printed above the signatures", initial: "The Supplier must sign and return one copy of this purchase order within 3 days to accept it. By signing, the Supplier agrees to carry out the order under the terms and conditions stated here." },
      { key: "signatory", label: "Signatory name and position", kind: "name", card: "sign", hint: "Printed under your signature" },
    ],
  },
  estimate: {
    label: "Estimate", title: "ESTIMATE", prefix: "EST-", party: "Estimate For",
    signLeft: "Customer Signatory", signRight: "Authorised Signatory",
    extra: [
      { key: "validUntil", label: "Valid until", date: true },
      { key: "supply", label: "Place of supply", kind: "name" },
      { key: "project", label: "Project" },
    ],
  },
  receipt: {
    label: "Receipt Voucher", title: "RECEIPT VOUCHER", prefix: "RV-", party: "Received From",
    signLeft: "Receiver's Signature", signRight: "Accountant's Signature",
    extra: [
      { key: "method", label: "Payment method", required: true, options: ["Cash", "Cheque", "Bank Transfer", "Card"] },
      { key: "chequeNo", label: "Cheque / transfer number", kind: "code" },
      { key: "chequeDate", label: "Cheque / transfer date", date: true },
      { key: "bank", label: "Bank", kind: "name" },
      { key: "purpose", label: "Being for", area: true, required: true, kind: "name" },
    ],
  },
}

// Suggested purchase order terms, used until the company saves its own
export const poTerms = `1. This is a fixed-price order based on the scope of works, drawings and specifications provided, and on the actual site condition.
2. The Supplier shall carry out the works properly and on time, in line with the scope, approved samples and drawings, and local standards and regulations.
3. Where required, shop drawings and material samples shall be submitted for our approval within five (5) working days of this order.
4. The Supplier shall hold all licences, permits and insurance needed for the works, and is responsible for its own workers, tools and costs.
5. We may inspect the works or goods at any reasonable time. Anything that does not meet this order may be rejected and will not be paid for until corrected.
6. If any part of the works is given to a third party, the Supplier remains fully responsible for it.
7. Extra or changed work will be paid only if we approved it in writing before it was carried out.
8. The works shall be completed within the period stated in this order. An extension of time will be given only for delays caused by us or agreed in writing.
9. The Supplier shall be responsible for losses caused by its own delay, up to the maximum penalty stated in this order.
10. The Supplier shall follow all health, safety and environmental laws and the site rules at all times.
11. Defective work or materials shall be corrected within three (3) working days of our written notice. Otherwise we may complete the work by other means and deduct the cost.
12. The Supplier shall protect existing property, keep the site clean and remove all debris on completion.
13. We may end this order by written notice. Work properly completed and accepted up to that date will be paid for.
14. The final invoice shall be sent with the signed completion certificate and the warranty certificate, where applicable.

Confidentiality & Non-Disclosure:
The terms of this order are confidential. Neither party shall disclose them to any other person or company, except where needed to carry out the order or required by law.`
export const standardTerms = (type: DocType, company?: Pick<Company, "terms">) => company?.terms[type] || (type === "po" ? poTerms : "")

// All money is calculated in whole fils to avoid rounding errors
export const toFils = (value: string) => Math.round((Number(value) || 0) * 100)
// quantities have up to 3 decimals and VAT up to 2, so both are made whole before multiplying
export const lineFils = (item: Item) => Math.round((Math.round((Number(item.qty) || 0) * 1000) * toFils(item.rate)) / 1000)
export const money = (fils: number) =>
  (fils / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const formatDate = (iso: string) => iso.split("-").reverse().join("/")
export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export function totals(doc: Pick<Doc, "type" | "items" | "vat" | "discount" | "advance" | "amount">) {
  if (doc.type === "receipt") {
    const amount = toFils(doc.amount)
    return { subtotal: amount, discount: 0, vat: 0, total: amount, advance: 0, balance: amount }
  }
  const subtotal = doc.items.reduce((sum, item) => sum + lineFils(item), 0)
  const discount = toFils(doc.discount)
  const vat = Math.round(((subtotal - discount) * Math.round((Number(doc.vat) || 0) * 100)) / 10000)
  const total = subtotal - discount + vat
  const advance = toFils(doc.advance)
  return { subtotal, discount, vat, total, advance, balance: total - advance }
}

const ones = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]
function words(n: number): string {
  if (n < 20) return ones[n]
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${ones[n % 10]}` : "")
  if (n < 1000) return `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${words(n % 100)}` : ""}`
  for (const [size, name] of [[1e9, "Billion"], [1e6, "Million"], [1e3, "Thousand"]] as const) {
    if (n >= size) return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ""}`
  }
  return ""
}
export function amountInWords(fils: number) {
  const dirhams = Math.floor(fils / 100)
  const rest = fils % 100
  return `${words(dirhams)} ${dirhams === 1 ? "Dirham" : "Dirhams"}${rest ? ` and ${words(rest)} Fils` : ""} Only`
}

// INV-0007 -> INV-0008, 602 -> 603
export function nextNumber(docs: Doc[], type: DocType, companyId: string) {
  const last = docs
    .filter((d) => d.type === type && d.companyId === companyId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .find((d) => /\d/.test(d.number))
  if (!last) return `${docConfig[type].prefix}0001`
  const taken = new Set(docs.filter((d) => d.type === type && d.companyId === companyId).map((d) => d.number))
  let number = last.number
  do {
    number = number.replace(/(\d+)(\D*)$/, (_, n: string, tail: string) => String(Number(n) + 1).padStart(n.length, "0") + tail)
  } while (taken.has(number))
  return number
}
