import { ClipboardList, FileText, Receipt, ShoppingCart, type LucideIcon } from "lucide-react"
import type { DocType } from "@/lib/documents"

export const docIcons: Record<DocType, LucideIcon> = { invoice: FileText, po: ShoppingCart, estimate: ClipboardList, receipt: Receipt }
