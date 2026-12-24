import { getCompanies, getDocs } from "./business"
import { nextNumber, type DocType, type Party } from "./documents"

export async function documentFormData(type: DocType) {
  const [companies, docs] = await Promise.all([getCompanies(), getDocs()])
  const parties = new Map<string, Party>()
  docs.forEach((d) => parties.has(d.party.name) || parties.set(d.party.name, d.party))
  return {
    companies: companies.map(({ logo: _l, bank: _b, website: _w, ...c }) => c),
    numbers: Object.fromEntries(companies.map((c) => [c.id, nextNumber(docs, type, c.id)])),
    parties: [...parties.values()],
    today: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dubai" }),
  }
}
