"use client"

import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer"
import { amountInWords, lineFils, longDate, money, toFils, totals, type Doc } from "@/lib/documents"

const navy = "#0f2747", amber = "#f59e0b", grey = "#5b6777", line = "#9aa5b4", pale = "#f1f4f8", red = "#b42318"
const border = `0.75 solid ${line}`
const s = StyleSheet.create({
  page: { paddingTop: 30, paddingBottom: 46, paddingHorizontal: 34, fontFamily: "Helvetica", fontSize: 8.5, color: "#1b2430" },
  bar: { position: "absolute", top: 0, left: 0, right: 0, height: 9, backgroundColor: navy, borderBottomWidth: 3, borderBottomColor: amber },
  row: { flexDirection: "row" },
  text: { fontSize: 8.5, lineHeight: 1.35 }, // always together, and not on the page itself: page numbers disappear with it
  bold: { fontFamily: "Helvetica-Bold" },
  grey: { color: grey },
  red: { color: red, fontFamily: "Helvetica-Bold" },
  grid: { borderTop: border, borderLeft: border },
  cell: { borderRight: border, borderBottom: border, paddingTop: 4.5, paddingBottom: 2.5, paddingHorizontal: 6 },
  label: { backgroundColor: pale, color: navy, fontFamily: "Helvetica-Bold" },
  th: { backgroundColor: navy, color: "#fff", fontFamily: "Helvetica-Bold", paddingVertical: 6, textAlign: "center" },
  logoBox: { width: 56, height: 56, backgroundColor: navy, borderBottomWidth: 4, borderBottomColor: amber, alignItems: "center", justifyContent: "center" },
  footer: { position: "absolute", bottom: 20, left: 34, right: 34, borderTop: border, paddingTop: 5, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: grey },
})

type Images = { logo: string; stamp: string; signature: string }
type Pair = [label: string, value: string | undefined]

function Header({ doc, logo }: { doc: Doc; logo: string }) {
  const { company } = doc
  return (
    <>
      <View style={s.bar} fixed />
      <View fixed style={[s.row, { alignItems: "center", marginBottom: 12 }, s.text]}>
        {logo ? (
          <Image src={logo} style={{ width: 74, height: 56, objectFit: "contain" }} />
        ) : (
          <View style={s.logoBox}><Text style={[s.bold, { color: "#fff", fontSize: company.short.length > 4 ? 12 : 17, lineHeight: 1 }]}>{company.short}</Text></View>
        )}
        <View style={{ flex: 1, paddingHorizontal: 12 }}>
          <Text style={[s.bold, { fontSize: 11.5, color: navy, lineHeight: 1.2, marginBottom: 2 }]}>{company.name}</Text>
          <Text style={s.grey}>{company.address}</Text>
          <Text style={s.grey}>{[company.phone, company.email, company.website].filter(Boolean).join("  |  ")}</Text>
        </View>
        <View style={{ width: 184, border: `1 solid ${navy}` }}>
          <Text style={[s.bold, { backgroundColor: navy, color: "#fff", fontSize: 13, textAlign: "center", paddingVertical: 6, lineHeight: 1.1 }]}>PURCHASE ORDER</Text>
          <View style={s.row}>
            <Text style={[s.bold, { width: 54, padding: 5, backgroundColor: pale, color: navy }]}>LPO No.</Text>
            <Text style={[s.red, { flex: 1, padding: 5, textAlign: "center" }]}>{doc.number}</Text>
          </View>
        </View>
      </View>
    </>
  )
}

function Footer({ doc }: { doc: Doc }) {
  return (
    <View style={s.footer} fixed>
      <Text>{doc.company.name}</Text>
      <Text render={({ pageNumber, totalPages }) => `LPO No. ${doc.number}   |   Page ${pageNumber} of ${totalPages}`} />
    </View>
  )
}

function Pairs({ pairs, width }: { pairs: Pair[]; width: number }) {
  const filled = pairs.filter(([, value]) => value)
  return (
    <View style={{ flex: 1 }}>
      {filled.map(([label, value], i) => (
        // the last row stretches so both halves end on the same line
        <View key={label} style={[s.row, i === filled.length - 1 ? { flexGrow: 1 } : {}]}>
          <Text style={[s.cell, s.label, { width }]}>{label}</Text>
          <Text style={[s.cell, { flex: 1 }, i === 0 ? s.bold : {}]}>{value}</Text>
        </View>
      ))}
    </View>
  )
}

const col = {
  n: { width: 32, textAlign: "center" }, b: { width: 50, textAlign: "center" }, d: { flex: 1 }, q: { width: 44, textAlign: "center" },
  u: { width: 40, textAlign: "center" }, r: { width: 68, textAlign: "right" }, a: { width: 80, textAlign: "right" },
} as const

function Signatures({ doc, images }: { doc: Doc; images: Images }) {
  const blank = (label: string) => (
    <View style={[s.row, { alignItems: "flex-end", marginTop: 15 }]}>
      <Text style={[s.grey, { width: 52 }]}>{label}</Text>
      <View style={{ flex: 1, borderBottom: border }} />
    </View>
  )
  return (
    <View wrap={false} style={{ marginTop: 12 }}>
      {doc.extra.acceptance ? <Text style={[s.red, { marginBottom: 10 }]}>{doc.extra.acceptance}</Text> : null}
      <View style={[s.row, s.grid]}>
        <View style={[s.cell, { flex: 1, padding: 10 }]}>
          <Text style={s.grey}>For and on behalf of</Text>
          <Text style={[s.bold, { color: navy }]}>{doc.company.name}</Text>
          <View style={[s.row, { height: 92, alignItems: "center", marginTop: 4 }]}>
            {doc.stamped && images.stamp ? <Image src={images.stamp} style={{ width: 98, height: 90, objectFit: "contain" }} /> : null}
            {doc.stamped && images.signature ? <Image src={images.signature} style={{ width: 116, height: 60, objectFit: "contain", marginLeft: images.stamp ? -8 : 0 }} /> : null}
          </View>
          <View style={{ borderTop: border, paddingTop: 4 }}>
            {doc.extra.signatory ? <Text style={s.bold}>{doc.extra.signatory}</Text> : null}
            <Text style={s.grey}>Authorised Signatory</Text>
          </View>
        </View>
        <View style={[s.cell, { flex: 1, padding: 10 }]}>
          <Text style={s.grey}>Accepted by (Supplier)</Text>
          <Text style={[s.bold, { color: navy }]}>{doc.party.name}</Text>
          {blank("Name")}
          {blank("Position")}
          {blank("Date")}
          {blank("Signature")}
          <Text style={[s.grey, { marginTop: 8, fontSize: 7.5 }]}>Please sign and add your company seal.</Text>
        </View>
      </View>
    </View>
  )
}

function Terms({ text }: { text: string }) {
  return (
    <View style={{ border, paddingBottom: 6 }}>
      {["Terms & Conditions:", ...text.split("\n")].map((raw, i) => {
        const l = raw.trim()
        if (!l) return null
        if (l.endsWith(":")) {
          return <Text key={i} minPresenceAhead={30} style={[s.label, { textAlign: "center", paddingVertical: 4, borderBottom: border, borderTop: i ? border : undefined, marginTop: i ? 6 : 0, marginBottom: 5 }]}>{l.slice(0, -1)}</Text>
        }
        const [, number, rest] = l.match(/^(\d+[.)])\s*(.+)$/) ?? [undefined, "", l]
        return (
          <View key={i} wrap={false} style={[s.row, { paddingHorizontal: 8, marginBottom: 3.5 }]}>
            {number ? <Text style={[s.bold, { width: 20, color: navy }]}>{number}</Text> : null}
            <Text style={{ flex: 1 }}>{rest}</Text>
          </View>
        )
      })}
    </View>
  )
}

export function PurchaseOrderPdf({ doc, images }: { doc: Doc; images: Images }) {
  const { company, party, extra } = doc
  const sum = totals(doc)
  const stamp = doc.stamped && images.stamp && doc.terms // without terms the signatures are on this page
  const vat = Number(doc.vat) > 0
  const sums: Pair[] = [
    ["Sub-Total", money(sum.subtotal)],
    ["Discount", sum.discount ? `- ${money(sum.discount)}` : "-"],
    ["Net Total Amount", money(sum.subtotal - sum.discount)],
    [vat ? `VAT ${doc.vat}%` : "VAT", vat ? money(sum.vat) : "-"],
  ]
  const conditions: Pair[] = [
    ["Commencement Date", extra.startDate && longDate(extra.startDate)],
    ["Execution Period", extra.period],
    ["Payment Terms", extra.payment],
    ["Invoice To", `${company.name}, ${company.address}`],
    ["Penalties", extra.penalties],
    ["Warranties", extra.warranties],
    ["Notes", doc.notes],
  ]

  return (
    <Document title={`Purchase Order ${doc.number}`} author={company.name}>
      <Page size="A4" style={s.page}>
        <Header doc={doc} logo={images.logo} />
        <View style={[s.text, { flexGrow: 1 }]}>

        <View style={s.grid}>
          <View style={s.row}>
            <Pairs width={82} pairs={[["Supplier", party.name], ["Attention", party.attention], ["Phone", party.phone], ["Email", party.email], ["Address", party.address], ["TRN", party.trn]]} />
            <Pairs width={74} pairs={[["Date", longDate(doc.date)], ["Ref. No.", extra.refNo], ["Our TRN", company.trn], ["Project No.", extra.projectNo], ["Project Name", extra.project], ["Site Contact", extra.siteContact]]} />
          </View>
          {extra.scope ? (
            <View style={s.row}>
              <Text style={[s.cell, s.label, { width: 82 }]}>Scope of Works</Text>
              <Text style={[s.cell, s.bold, { flex: 1 }]}>{extra.scope}</Text>
            </View>
          ) : null}
        </View>

        {extra.quotation ? (
          <Text style={{ marginVertical: 9 }}>
            With reference to your quotation <Text style={s.red}>Ref. No. {extra.quotation}{extra.quotationDate ? ` dated ${longDate(extra.quotationDate)}` : ""}</Text>, we are pleased to place our order as per the following details:
          </Text>
        ) : (
          <Text style={{ marginVertical: 9 }}>We are pleased to place our order with you as per the following details:</Text>
        )}

        <View style={{ flexGrow: 1 }}>
          <View fixed style={[s.row, s.grid]}>
            {([["Item", col.n], ["BOQ No.", col.b], ["Scope of Works", col.d], ["Qty", col.q], ["Unit", col.u], ["Unit Price", col.r], ["Total (AED)", col.a]] as const).map(([label, width]) => (
              <Text key={label} style={[s.cell, width, s.th]}>{label}</Text>
            ))}
          </View>
          {doc.items.map((item, i) => (
            <View key={i} wrap={false} style={[s.row, { borderLeft: border }]}>
              <Text style={[s.cell, col.n]}>{i + 1}</Text>
              <Text style={[s.cell, col.b]}>{item.boq || "-"}</Text>
              <Text style={[s.cell, col.d]}>{item.description}</Text>
              <Text style={[s.cell, col.q]}>{item.qty}</Text>
              <Text style={[s.cell, col.u]}>{item.unit || "-"}</Text>
              <Text style={[s.cell, col.r]}>{money(toFils(item.rate))}</Text>
              <Text style={[s.cell, col.a, s.bold]}>{money(lineFils(item))}</Text>
            </View>
          ))}
          {/* empty space on short orders keeps the column lines, as on a printed form */}
          <View style={[s.row, { flexGrow: 1, borderLeft: border }]}>
            {Object.values(col).map((width, i) => <View key={i} style={[s.cell, width, { paddingVertical: 0 }]} />)}
          </View>
        </View>

        <View wrap={false} style={{ borderLeft: border }}>
          <View style={s.row}>
            <View style={[s.cell, s.row, { flex: 1, alignItems: "center", paddingVertical: 0 }]}>
              {stamp ? <Image src={images.stamp} style={{ width: 74, height: 68, objectFit: "contain", marginHorizontal: 14 }} /> : null}
              {vat && !party.trn ? (
                <Text style={{ flex: 1 }}><Text style={s.red}>NOTE: </Text>Please submit your VAT registration certificate. VAT cannot be paid without a valid TRN.</Text>
              ) : null}
            </View>
            <View style={{ width: 176 }}>
              {sums.map(([label, value]) => (
                <View key={label} style={s.row}>
                  <Text style={[s.cell, s.bold, { flex: 1 }]}>{label}</Text>
                  <Text style={[s.cell, col.a]}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={[s.row, { backgroundColor: navy, color: "#fff", fontFamily: "Helvetica-Bold", fontSize: 10 }]}>
            <Text style={[s.cell, { flex: 1, textAlign: "right", paddingRight: 10, paddingVertical: 5 }]}>Total Amount AED</Text>
            <Text style={[s.cell, { width: 80, textAlign: "right", paddingVertical: 5 }]}>{money(sum.total)}</Text>
          </View>
          <View style={s.row}>
            <Text style={[s.cell, s.label, { width: 104 }]}>Amount in Words</Text>
            <Text style={[s.cell, s.bold, { flex: 1, textTransform: "uppercase" }]}>{amountInWords(sum.total)}</Text>
          </View>
        </View>
        <View>
          <View fixed style={{ borderTop: border, marginTop: -0.75 }} />
          {conditions.filter(([, value]) => value).map(([label, value]) => (
            <View key={label} wrap={(value?.length ?? 0) > 1500} style={[s.row, { borderLeft: border }]}>
              <Text style={[s.cell, s.label, { width: 104 }]}>{label}</Text>
              <Text style={[s.cell, { flex: 1 }, label === "Payment Terms" ? s.bold : {}]}>{value}</Text>
            </View>
          ))}
        </View>

        {!doc.terms && <Signatures doc={doc} images={images} />}
        </View>
        <Footer doc={doc} />
      </Page>

      {doc.terms ? (
        <Page size="A4" style={s.page}>
          <Header doc={doc} logo={images.logo} />
          <View style={[s.text, { flexGrow: 1 }]}>
          <View style={[s.grid, s.row, { marginBottom: 10 }]}>
            <Text style={[s.cell, s.label, { width: 62 }]}>Supplier</Text>
            <Text style={[s.cell, { flex: 1 }]}>{party.name}</Text>
            <Text style={[s.cell, s.label, { width: 62 }]}>{extra.project ? "Project" : "Date"}</Text>
            <Text style={[s.cell, { flex: 1 }]}>{extra.project || longDate(doc.date)}</Text>
          </View>
          <Terms text={doc.terms} />
          <Signatures doc={doc} images={images} />
          </View>
          <Footer doc={doc} />
        </Page>
      ) : null}
    </Document>
  )
}
