"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Building2, Plus, Trash2 } from "lucide-react"
import { saveDocument } from "@/app/dashboard/business-actions"
import { ActionForm, Card, Field, useRows } from "@/components/dashboard/form"
import { inputClass } from "@/components/dashboard/input-class"
import { Button } from "@/components/ui/button"
import { amountInWords, docConfig, lineFils, money, standardTerms, totals, type Company, type Doc, type DocType, type Item, type Party } from "@/lib/documents"
import { docRules, extraRules, itemBlank, itemRules, partyRules, poItemRules } from "@/lib/rules"

export type FormCompany = Omit<Company, "logo" | "bank" | "website">
type Live = Pick<Doc, "type" | "items" | "vat" | "discount" | "advance" | "amount">

const units = ["LS", "sqm", "sqft", "m", "nos", "trip", "hour", "day", "month", "ton", "kg", "set"]
const columns = "xl:grid xl:grid-cols-[1.5rem_minmax(0,1fr)_5rem_5.5rem_8rem_7rem_2.25rem] xl:gap-3"
const poColumns = "xl:grid xl:grid-cols-[1.5rem_5rem_minmax(0,1fr)_5rem_5.5rem_8rem_7rem_2.25rem] xl:gap-3"

function readLive(form: HTMLFormElement, type: DocType): Live {
  const data = new FormData(form)
  const column = (key: string) => data.getAll(`items.${key}`).map(String)
  const [qty, unit, rate] = ["qty", "unit", "rate"].map(column)
  const value = (key: string) => String(data.get(key) ?? "")
  return {
    type,
    items: column("description").map((description, i) => ({ description, qty: qty[i], unit: unit[i], rate: rate[i] })),
    vat: value("vat"),
    discount: value("discount"),
    advance: value("advance"),
    amount: value("amount"),
  }
}

function Items({ po, initial, live, onChange }: { po: boolean; initial: Item[]; live: Live; onChange: () => void }) {
  const { rows, add, remove } = useRows("items", initial, { description: "", rate: "", ...itemBlank })
  const grid = po ? poColumns : columns
  useEffect(onChange, [rows.length]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className={`hidden text-xs font-medium uppercase tracking-wide text-muted-foreground ${grid}`}>
        <span>#</span>{po && <span>BOQ no.</span>}<span>Description</span><span>Qty</span><span>Unit</span><span>Unit price</span><span className="text-right">Amount</span><span />
      </div>
      {rows.map((row, i) => (
        <div key={row.id} data-row className={`grid grid-cols-2 gap-3 sm:grid-cols-4 border-b border-border/60 pb-4 ${grid}`}>
          <span className="max-xl:order-first self-center text-sm text-muted-foreground sm:col-span-3 xl:col-span-1 xl:self-start xl:pt-2"><span className="xl:hidden">Item </span>{i + 1}</span>
          {po && <Field name="items.boq" rule={poItemRules.boq} index={i} defaultValue={row.values.boq} labelClass="xl:sr-only" className="col-span-2 sm:col-span-4 xl:col-span-1" />}
          <Field name="items.description" rule={itemRules.description} index={i} defaultValue={row.values.description} area rows={2} labelClass="xl:sr-only" className="col-span-2 sm:col-span-4 xl:col-span-1" />
          <Field name="items.qty" rule={itemRules.qty} index={i} defaultValue={row.values.qty} blank={itemBlank.qty} labelClass="xl:sr-only" />
          <Field name="items.unit" rule={itemRules.unit} index={i} defaultValue={row.values.unit} blank={itemBlank.unit} list="units" labelClass="xl:sr-only" />
          <Field name="items.rate" rule={itemRules.rate} index={i} defaultValue={row.values.rate} labelClass="xl:sr-only" />
          <span className="text-right text-sm font-medium tabular-nums xl:pt-2">
            <span className="mb-3.5 block xl:hidden">Amount</span>
            {live.items[i] ? money(lineFils(live.items[i])) : "0.00"}
          </span>
          <Button type="button" variant="ghost" size="icon" className="max-xl:order-first justify-self-end" aria-label={`Remove item ${i + 1}`} disabled={rows.length === 1} onClick={() => remove(row.id)}><Trash2 /></Button>
        </div>
      ))}
      <datalist id="units">{units.map((u) => <option key={u} value={u} />)}</datalist>
      <Button type="button" variant="outline" size="sm" onClick={add}><Plus /> Add item</Button>
    </>
  )
}

export function DocumentForm({
  type,
  doc,
  companies,
  numbers,
  parties,
  today,
}: {
  type: DocType
  doc?: Doc
  companies: FormCompany[]
  numbers: Record<string, string>
  parties: Party[]
  today: string
}) {
  const config = docConfig[type]
  const rules = docRules(type)
  const extras = extraRules(type)
  const receipt = type === "receipt"
  const [companyId, setCompanyId] = useState(companies.some((c) => c.id === doc?.companyId) ? doc!.companyId : companies[0]?.id)
  const [stamped, setStamped] = useState(doc?.stamped ?? false)
  const [live, setLive] = useState<Live>({
    type, items: doc?.items ?? [], vat: doc?.vat ?? "", discount: doc?.discount ?? "", advance: doc?.advance ?? "", amount: doc?.amount ?? "",
  })
  const box = useRef<HTMLDivElement>(null)
  const company = companies.find((c) => c.id === companyId)
  const own = doc && doc.companyId === companyId
  const sum = totals(live)
  const refresh = () => {
    const form = box.current?.closest("form")
    if (form) setLive(readLive(form, type))
  }
  const vatOptions = [{ value: "", label: "No VAT" }, { value: "5", label: "5% (UAE standard)" }]
  if (doc?.vat && doc.vat !== "5") vatOptions.push({ value: doc.vat, label: `${doc.vat}%` })

  // picking a known client fills in the empty details from their last document
  function fill(name: string) {
    const known = parties.find((p) => p.name === name)
    if (!known) return
    for (const key of ["attention", "address", "phone", "email", "trn"] as const) {
      const input = box.current?.querySelector<HTMLInputElement>(`[name="party.${key}"]`)
      if (input && !input.value) input.value = known[key]
    }
  }

  const extraFields = (card?: "conditions" | "sign") =>
    config.extra.filter((e) => e.card === card).map((e) => (
      <Field key={e.key} name={`extra.${e.key}`} rule={extras[e.key]} defaultValue={doc ? doc.extra[e.key] : e.initial} hint={e.hint} area={e.area} className={e.area ? "sm:col-span-2" : ""} />
    ))

  const line = (label: string, fils: number, strong = false) => (
    <div className={`flex justify-between gap-4 ${strong ? "border-t border-border pt-3 text-lg font-bold text-primary" : "text-sm"}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{money(fils)}</dd>
    </div>
  )

  return (
    <ActionForm
      action={saveDocument}
      submit={doc ? `Update ${config.label}` : `Generate ${config.label}`}
      latin
      footer={<p className="text-right"><span className="block text-xs text-muted-foreground">{sum.advance > 0 ? "Balance due" : "Total"}</span><span className="font-serif text-xl font-bold tabular-nums">AED {money(sum.balance)}</span></p>}
    >
      <div ref={box} onInput={refresh} className="space-y-6">
        <input type="hidden" name="id" value={doc?.id ?? ""} />
        <input type="hidden" name="type" value={type} />

        <Card title={`${config.label} details`}>
          <label className="block space-y-1.5">
            <span className="block text-sm font-medium">From (your company)<span className="text-primary"> *</span></span>
            <select name="companyId" value={companyId} onChange={(e) => setCompanyId(e.target.value)} className={inputClass}>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {company && (
            <p className="flex items-start gap-3 rounded-lg bg-background p-3 text-sm text-muted-foreground">
              <Building2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {[company.address, company.phone, company.email].filter(Boolean).join(" · ")}
                <span className="block">{company.trn ? `TRN ${company.trn}` : "No TRN added"} · <Link href={`/dashboard/companies/${company.id}`} target="_blank" className="text-primary underline">Edit company</Link></span>
              </span>
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field key={companyId} name="number" rule={{ ...rules.number, label: `${config.label} number` }} defaultValue={own ? doc.number : numbers[companyId]} hint="You can change this. The next one counts up from it." />
            <Field name="date" rule={rules.date} defaultValue={doc?.date ?? today} />
          </div>
        </Card>

        <Card title={config.party} text="Choose a name you used before to fill in the details.">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="party.name" rule={partyRules.name} defaultValue={doc?.party.name} list="parties" onValue={fill} />
            <Field name="party.attention" rule={partyRules.attention} defaultValue={doc?.party.attention} />
            <Field name="party.phone" rule={partyRules.phone} defaultValue={doc?.party.phone} />
            <Field name="party.email" rule={partyRules.email} defaultValue={doc?.party.email} />
            <Field name="party.address" rule={partyRules.address} defaultValue={doc?.party.address} />
            <Field name="party.trn" rule={partyRules.trn} defaultValue={doc?.party.trn} hint="15 digits" />
          </div>
          <datalist id="parties">{parties.map((p) => <option key={p.name} value={p.name} />)}</datalist>
        </Card>

        <Card title={receipt ? "Payment" : "Reference"}>
          <div className="grid gap-5 sm:grid-cols-2">
            {receipt && <Field name="amount" rule={{ ...rules.amount, label: "Amount received (AED)" }} defaultValue={doc?.amount} hint={sum.total > 0 ? amountInWords(sum.total) : undefined} />}
            {extraFields()}
          </div>
        </Card>

        {!receipt && (
          <>
            <Card title="Items" text="Prices are in AED.">
              <Items po={type === "po"} initial={doc?.items ?? [{ description: "", rate: "", ...itemBlank }]} live={live} onChange={refresh} />
            </Card>
            <Card title="Totals">
              <div className="grid gap-8 lg:grid-cols-2">
                <div className="space-y-5">
                  <Field name="vat" rule={rules.vat} defaultValue={doc?.vat} options={vatOptions} hint={type === "invoice" && !company?.trn ? "Add this company's TRN before charging VAT." : undefined} />
                  <Field name="discount" rule={{ ...rules.discount, label: "Discount (AED)" }} defaultValue={doc?.discount} />
                  {type === "invoice" && <Field name="advance" rule={{ ...rules.advance, label: "Advance paid (AED)" }} defaultValue={doc?.advance} />}
                </div>
                <dl className="h-fit space-y-3 rounded-lg bg-background p-5">
                  {line("Subtotal", sum.subtotal)}
                  {sum.discount > 0 && line("Discount", -sum.discount)}
                  {sum.vat > 0 && line(`VAT ${live.vat}%`, sum.vat)}
                  {line("Total AED", sum.total, true)}
                  {sum.advance > 0 && line("Advance paid", -sum.advance)}
                  {sum.advance > 0 && line("Balance due AED", sum.balance, true)}
                  {sum.total > 0 && <p className="text-xs text-muted-foreground">{amountInWords(sum.total)}</p>}
                </dl>
              </div>
            </Card>
          </>
        )}

        {type === "po" && (
          <Card title="Work and payment conditions" text="Suggested wording. Change it to match what you agreed with the supplier.">
            <div className="grid gap-5 sm:grid-cols-2">{extraFields("conditions")}</div>
          </Card>
        )}

        <Card title={receipt ? "Notes" : "Notes and terms"}>
          <Field name="notes" rule={rules.notes} defaultValue={doc?.notes} area />
          {!receipt && <Field key={`terms-${companyId}`} name="terms" rule={rules.terms} defaultValue={own ? doc.terms : standardTerms(type, company)} area rows={6} hint="Standard terms are saved under My Companies." />}
        </Card>

        <Card title="Stamp and signature">
          {type === "po" && extraFields("sign")}
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="stamped" checked={stamped} onChange={(e) => setStamped(e.target.checked)} className="size-4 accent-[var(--primary)]" />
            Add company stamp and signature
          </label>
          {stamped && (company?.stamp || company?.signature ? (
            <div className="flex w-fit max-w-full flex-wrap items-end gap-x-6 gap-y-2 rounded-lg bg-white p-4" data-marks>
              {company.stamp && <img src={company.stamp} alt="Company stamp" className="h-28 object-contain" />}
              {company.signature && <img src={company.signature} alt="Signature" className="h-16 object-contain" />}
            </div>
          ) : (
            <p className="text-sm text-red-400">
              This company has no stamp or signature yet.{" "}
              <Link href={`/dashboard/companies/${companyId}`} target="_blank" className="underline">Upload them here</Link>, then reload this page.
            </p>
          ))}
        </Card>
      </div>
    </ActionForm>
  )
}
