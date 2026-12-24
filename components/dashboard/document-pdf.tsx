"use client"

import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer"
import { PurchaseOrderPdf } from "@/components/dashboard/purchase-order-pdf"
import { amountInWords, docConfig, formatDate, lineFils, money, totals, type Doc } from "@/lib/documents"

Font.registerHyphenationCallback((word) => [word])

const navy = "#0f2747", amber = "#f59e0b", grey = "#5b6777", line = "#d5dbe3", pale = "#f4f6f9"
const s = StyleSheet.create({
  page: { paddingTop: 34, paddingBottom: 62, paddingHorizontal: 38, fontFamily: "Helvetica", fontSize: 9, color: "#1b2430" },
  body: { fontSize: 9, lineHeight: 1.4 }, // always together, and not on the page itself: page numbers disappear with it
  bar: { position: "absolute", top: 0, left: 0, right: 0, height: 10, backgroundColor: navy, borderBottomWidth: 3, borderBottomColor: amber },
  row: { flexDirection: "row" },
  bold: { fontFamily: "Helvetica-Bold" },
  grey: { color: grey },
  logoBox: { width: 62, height: 62, backgroundColor: navy, borderBottomWidth: 5, borderBottomColor: amber, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 7.5, color: grey, textTransform: "uppercase", letterSpacing: 0.6 },
  box: { flex: 1, backgroundColor: pale, borderLeftWidth: 3, borderLeftColor: amber, padding: 10 },
  th: { color: "#fff", fontFamily: "Helvetica-Bold", fontSize: 8.5 },
  heading: { fontFamily: "Helvetica-Bold", color: navy, fontSize: 10, marginBottom: 3 },
  footer: { position: "absolute", bottom: 24, left: 38, right: 38, borderTopWidth: 1, borderTopColor: line, paddingTop: 6, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: grey },
})
const col = { n: { width: 24 }, d: { flex: 1, paddingRight: 8 }, q: { width: 42, textAlign: "right" }, u: { width: 44, textAlign: "center" }, r: { width: 72, textAlign: "right" }, a: { width: 82, textAlign: "right" } } as const

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={[s.row, { justifyContent: "space-between", paddingVertical: 4, paddingHorizontal: 8 }, strong ? { backgroundColor: navy, color: "#fff", fontFamily: "Helvetica-Bold", fontSize: 10.5 } : { borderBottomWidth: 1, borderBottomColor: line }]}>
      <Text>{label}</Text>
      <Text>{value}</Text>
    </View>
  )
}

function Section({ title, text }: { title: string; text: string }) {
  if (!text) return null
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={s.heading} minPresenceAhead={30}>{title}</Text>
      {text.split("\n").map((l, i) => (
        <Text key={i} style={l.endsWith(":") ? [s.heading, { marginTop: 4 }] : { marginBottom: 2 }} minPresenceAhead={l.endsWith(":") ? 40 : 0}>{l || " "}</Text>
      ))}
    </View>
  )
}

export function DocumentPdf({ doc, images }: { doc: Doc; images: { logo: string; stamp: string; signature: string } }) {
  if (doc.type === "po") return <PurchaseOrderPdf doc={doc} images={images} />
  const config = docConfig[doc.type]
  const { company, party } = doc
  const sum = totals(doc)
  const receipt = doc.type === "receipt"
  const title = doc.type === "invoice" && company.trn && Number(doc.vat) > 0 ? "TAX INVOICE" : config.title
  const extras = config.extra
    .filter((e) => doc.extra[e.key])
    .map((e) => ({ label: e.label, value: e.date ? formatDate(doc.extra[e.key]) : doc.extra[e.key] }))

  return (
    <Document title={`${config.label} ${doc.number}`} author={company.name}>
      <Page size="A4" style={s.page}>
        <View style={s.bar} fixed />
        <View style={s.body}>

        <View style={[s.row, { alignItems: "center" }]}>
          {images.logo ? (
            <Image src={images.logo} style={{ width: 80, height: 62, objectFit: "contain" }} />
          ) : (
            <View style={s.logoBox}>
              <Text style={[s.bold, { color: "#fff", fontSize: company.short.length > 4 ? 13 : 18, lineHeight: 1 }]}>{company.short}</Text>
            </View>
          )}
          <View style={{ flex: 1, paddingLeft: 14 }}>
            <Text style={[s.bold, { fontSize: 13.5, color: navy, lineHeight: 1.25 }]}>{company.name}</Text>
            <Text style={[s.grey, { marginTop: 3 }]}>{company.address}</Text>
            <Text style={s.grey}>{[company.phone, company.email, company.website].filter(Boolean).join("   |   ")}</Text>
            {company.trn ? <Text style={s.grey}>TRN: {company.trn}</Text> : null}
          </View>
        </View>

        <View style={[s.row, { justifyContent: "space-between", alignItems: "flex-end", marginTop: 20, marginBottom: 12 }]}>
          <Text style={[s.bold, { fontSize: 23, color: navy, lineHeight: 1 }]}>{title}</Text>
          <View style={s.row}>
            <View style={{ marginRight: 26 }}><Text style={s.label}>Number</Text><Text style={[s.bold, { fontSize: 11 }]}>{doc.number}</Text></View>
            <View><Text style={s.label}>Date</Text><Text style={[s.bold, { fontSize: 11 }]}>{formatDate(doc.date)}</Text></View>
          </View>
        </View>

        <View style={s.row}>
          <View style={s.box}>
            <Text style={s.label}>{config.party}</Text>
            <Text style={[s.bold, { fontSize: 11, marginTop: 2 }]}>{party.name}</Text>
            {party.attention ? <Text>Attn: {party.attention}</Text> : null}
            {party.address ? <Text>{party.address}</Text> : null}
            {party.phone || party.email ? <Text>{[party.phone, party.email].filter(Boolean).join("  |  ")}</Text> : null}
            {party.trn ? <Text>TRN: {party.trn}</Text> : null}
          </View>
          {!receipt && extras.length > 0 && (
            <View style={[s.box, { marginLeft: 12, borderLeftColor: navy }]}>
              {extras.map((e) => (
                <View key={e.label} style={[s.row, { marginBottom: 2 }]}>
                  <Text style={[s.grey, { width: 96 }]}>{e.label}</Text>
                  <Text style={[s.bold, { flex: 1 }]}>{e.value}</Text>
                </View>
              ))}
            </View>
          )}
          {receipt && (
            <View style={{ width: 170, marginLeft: 12, backgroundColor: navy, padding: 12, justifyContent: "center" }}>
              <Text style={[s.label, { color: "#cbd5e1" }]}>Amount received</Text>
              <Text style={[s.bold, { color: "#fff", fontSize: 17, marginTop: 3, lineHeight: 1.2 }]}>AED {money(sum.total)}</Text>
            </View>
          )}
        </View>

        {receipt ? (
          <View style={{ marginTop: 16 }}>
            {[{ label: "The sum of", value: amountInWords(sum.total) }, ...extras].map((e) => (
              <View key={e.label} style={[s.row, { borderBottomWidth: 1, borderBottomColor: line, paddingVertical: 8 }]}>
                <Text style={[s.grey, { width: 140 }]}>{e.label}</Text>
                <Text style={[s.bold, { flex: 1 }]}>{e.value}</Text>
              </View>
            ))}
          </View>
        ) : (
          <>
            <View style={{ marginTop: 16 }}>
              <View fixed style={[s.row, s.th, { backgroundColor: navy, paddingVertical: 7, paddingHorizontal: 8 }]}>
                <Text style={col.n}>#</Text><Text style={col.d}>Description</Text><Text style={col.q}>Qty</Text>
                <Text style={col.u}>Unit</Text><Text style={col.r}>Price (AED)</Text><Text style={col.a}>Amount (AED)</Text>
              </View>
              {doc.items.map((item, i) => (
                <View key={i} wrap={false} style={[s.row, { paddingVertical: 7, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: line, backgroundColor: i % 2 ? pale : "#fff" }]}>
                  <Text style={col.n}>{i + 1}</Text><Text style={col.d}>{item.description}</Text><Text style={col.q}>{item.qty}</Text>
                  <Text style={col.u}>{item.unit || "-"}</Text><Text style={col.r}>{money(Math.round(Number(item.rate) * 100))}</Text><Text style={[col.a, s.bold]}>{money(lineFils(item))}</Text>
                </View>
              ))}
            </View>
            <View wrap={false} style={[s.row, { marginTop: 12 }]}>
              <View style={{ flex: 1, paddingRight: 24 }}>
                <Text style={s.label}>Total in words</Text>
                <Text style={[s.bold, { marginTop: 2 }]}>{amountInWords(sum.total)}</Text>
              </View>
              <View style={{ width: 226 }}>
                <Line label="Subtotal" value={money(sum.subtotal)} />
                {sum.discount > 0 && <Line label="Discount" value={`- ${money(sum.discount)}`} />}
                {Number(doc.vat) > 0 && <Line label={`VAT ${doc.vat}%`} value={money(sum.vat)} />}
                <Line label="Total AED" value={money(sum.total)} strong />
                {sum.advance > 0 && <Line label="Advance paid" value={`- ${money(sum.advance)}`} />}
                {sum.advance > 0 && <Line label="Balance due AED" value={money(sum.balance)} strong />}
              </View>
            </View>
          </>
        )}

        <Section title="Notes" text={doc.notes} />
        <Section title="Terms & Conditions" text={doc.terms} />
        {doc.type === "invoice" && <Section title="Bank Details" text={company.bank} />}

        <View wrap={false} style={[s.row, { justifyContent: "space-between", marginTop: 26 }]}>
          <View style={{ width: 180, justifyContent: "flex-end" }}>
            <Text style={{ borderTopWidth: 1, borderTopColor: grey, paddingTop: 4 }}>{config.signLeft}</Text>
          </View>
          <View style={{ width: 220 }}>
            <View style={[s.row, { height: 98, alignItems: "flex-end" }]}>
              {doc.stamped && images.stamp ? <Image src={images.stamp} style={{ width: 104, height: 96, objectFit: "contain" }} /> : null}
              {doc.stamped && images.signature ? <Image src={images.signature} style={{ width: 122, height: 64, objectFit: "contain", marginLeft: images.stamp ? -8 : 0 }} /> : null}
            </View>
            <Text style={{ borderTopWidth: 1, borderTopColor: grey, paddingTop: 4 }}>{config.signRight}</Text>
          </View>
        </View>

        </View>

        <View style={s.footer} fixed>
          <Text>{company.name}</Text>
          <Text render={({ pageNumber, totalPages }) => `${doc.number}   |   Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}
