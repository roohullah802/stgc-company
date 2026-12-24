"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { ArrowLeft, Download, Pencil, Printer, Share2, Trash2 } from "lucide-react"
import { removeDocument } from "@/app/dashboard/business-actions"
import { Button } from "@/components/ui/button"
import { docConfig, money, totals, type Doc } from "@/lib/documents"

// Phones and tablets cannot show a PDF inside a page, so draw its pages as pictures there
async function drawPages(blob: Blob) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString()
  const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) })
  try {
    const file = await task.promise
    const pages: string[] = []
    for (let n = 1; n <= file.numPages; n++) {
      const page = await file.getPage(n)
      const viewport = page.getViewport({ scale: 1600 / page.getViewport({ scale: 1 }).width })
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      await page.render({ canvas, viewport }).promise
      pages.push(canvas.toDataURL("image/png"))
    }
    return pages
  } finally {
    await task.destroy()
  }
}

export function DocumentViewer({ doc, images }: { doc: Doc; images: { logo: string; stamp: string; signature: string } }) {
  const [file, setFile] = useState<{ blob: File; url: string }>()
  const [pages, setPages] = useState<string[]>()
  const [message, setMessage] = useState("")
  const frame = useRef<HTMLIFrameElement>(null)
  const label = `${docConfig[doc.type].label} ${doc.number}`

  useEffect(() => {
    let url = ""
    let active = true
    async function build() {
      const [{ pdf }, { DocumentPdf }] = await Promise.all([import("@react-pdf/renderer"), import("./document-pdf")])
      const blob = await pdf(<DocumentPdf doc={doc} images={images} />).toBlob()
      if (!active) return
      const touch = !navigator.pdfViewerEnabled || matchMedia("(pointer: coarse)").matches
      const drawn = touch ? await drawPages(blob).catch(() => []) : undefined
      if (!active) return
      setPages(drawn)
      const name = `${label} - ${doc.party.name}`.replace(/[^\w .-]+/g, "-").slice(0, 100)
      url = URL.createObjectURL(blob)
      setFile({ blob: new File([blob], `${name}.pdf`, { type: "application/pdf" }), url })
    }
    build().catch(() => setMessage("Could not create the PDF. Edit the document and check its logo, stamp and signature images."))
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [doc, images, label])

  function download() {
    const a = document.createElement("a")
    a.href = file!.url
    a.download = file!.blob.name
    a.click()
  }

  function print() {
    if (pages?.length) return window.print()
    try {
      frame.current!.contentWindow!.focus()
      frame.current!.contentWindow!.print()
    } catch {
      window.open(file!.url, "_blank")
    }
  }

  async function share() {
    const text = `${label} from ${doc.company.name}: AED ${money(totals(doc).total)}`
    if (navigator.canShare?.({ files: [file!.blob] })) {
      await navigator.share({ files: [file!.blob], title: label, text }).catch(() => {})
      return
    }
    download()
    setMessage("This browser cannot attach files directly. The PDF was downloaded: attach it in the WhatsApp window that opened.")
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener")
  }

  return (
    <>
      <Link href="/dashboard/history" className="mb-2 inline-flex items-center gap-2 py-1 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Document History</Link>
      <h1 className="mb-4 font-serif text-3xl font-bold">{label}</h1>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button onClick={print} disabled={!file}><Printer /> Print</Button>
        <Button onClick={download} disabled={!file}><Download /> Download PDF</Button>
        <Button onClick={share} disabled={!file}><Share2 /> Share</Button>
        <Button asChild variant="outline"><Link href={`/dashboard/documents/${doc.id}/edit`}><Pencil /> Edit</Link></Button>
        <Button
          variant="ghost"
          onClick={async () => {
            if (!confirm(`Delete ${label}? This cannot be undone.`)) return
            const result = await removeDocument(doc.id)
            if (result?.error) setMessage(result.error)
          }}
        >
          <Trash2 className="text-red-400" /> Delete
        </Button>
      </div>
      {message && <p role="status" className="mb-4 text-sm text-primary">{message}</p>}
      {file && pages ? (
        <>
          {pages.length === 0 && <p className="text-muted-foreground">Your PDF is ready. Tap Download PDF to open it.</p>}
          <div className="space-y-4" data-pages>
            {pages.map((src, i) => <img key={i} src={src} alt={`${label}, page ${i + 1}`} className="w-full rounded-lg border border-border bg-white" />)}
          </div>
          {createPortal(<div className="print-pages"><style>{"@page{margin:0}"}</style>{pages.map((src, i) => <img key={i} src={src} alt="" />)}</div>, document.body)}
        </>
      ) : file ? (
        <iframe ref={frame} src={file.url} title={label} className="h-[80vh] w-full rounded-lg border border-border bg-white" />
      ) : (
        !message && <p className="text-muted-foreground">Creating PDF...</p>
      )}
    </>
  )
}
