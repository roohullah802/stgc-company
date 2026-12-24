import { cache } from "react"
import { requireAdmin } from "./auth"
import type { Company, Doc } from "./documents"
import { listRecords, readRecord } from "./store"

// Server only and private: every read checks the login first.
const estimateTerms = `1. The client shall provide all necessary permits, approvals, access passes and site-related documents required to commence and execute the work.
2. Any items the client wishes to retain must be clearly identified and communicated to us before demolition work commences.
3. The client must ensure that all electrical, water, drainage, gas and other services are safely disconnected before demolition, or clearly identify their locations.
4. The work area shall be completely vacant and free from valuable or personal belongings before work begins.
5. Work shall be carried out carefully and professionally, following applicable site safety rules and regulations.
6. Debris and waste from the agreed scope shall be collected, transported and disposed of at an approved facility.
7. Final cleaning of the work area shall be carried out on completion, as per the agreed scope.
8. Additional work beyond the agreed scope is subject to a separate quotation and client approval.
9. Delays caused by site access, permits, client instructions or other circumstances beyond our control may affect the schedule.
10. We are not responsible for damage to concealed cables, pipelines or services not disconnected or identified by the client.
11. The client shall provide a designated area for temporary collection of demolition waste, if required.
12. Commencement and completion are subject to site readiness and the agreed project schedule.

Payment terms:
50% advance payment upon commencement of the work.
40% progress payment upon completion of 50% of the work.
10% final payment within 5 to 10 days after project clearance and handover.`

const starting: Company[] = [
  {
    id: "stgc", name: "Syed Wahab Shah Transport & General Contracting L.L.C", short: "STGC",
    address: "Musaffah M-39, Abu Dhabi, U.A.E.", phone: "+971 50 639 0295", email: "info@stgcuae.com", website: "", trn: "", bank: "",
    logo: "", stamp: "", signature: "", terms: { invoice: "", po: "", estimate: estimateTerms, receipt: "" },
  },
  {
    id: "home-champion", name: "Home Champion Technical Services L.L.C", short: "HC",
    address: "Dubai, U.A.E.", phone: "+971 50 639 0295", email: "", website: "", trn: "", bank: "",
    logo: "", stamp: "", signature: "", terms: { invoice: "", po: "", estimate: estimateTerms, receipt: "" },
  },
]

export const getCompanies = cache(async (): Promise<Company[]> => {
  await requireAdmin()
  return (await readRecord<Company[]>(2)) ?? starting
})

export const getDocs = cache(async (): Promise<Doc[]> => {
  await requireAdmin()
  return (await listRecords<Doc>()).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
})

export async function getDoc(id: string): Promise<Doc | null> {
  await requireAdmin()
  const number = Number(id)
  return Number.isInteger(number) && number >= 1000 ? readRecord<Doc>(number) : null
}
