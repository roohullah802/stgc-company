import type { PageText } from "./page-text"

export type Pair = { title: string; text: string }
export type Fact = { value: string; label: string }

export const iconNames = ["building", "hammer", "paint", "truck", "home", "wrench"] as const
export type IconName = (typeof iconNames)[number]

export type Service = {
  slug: string
  icon: IconName
  title: string
  short: string
  image: string
  summary: string
  overview: string[]
  scope: Pair[]
  idealFor: string[]
}

export type Project = {
  slug: string
  title: string
  category: string
  year: string
  location: string
  image: string
  description: string
  facts: Fact[]
  scope: string[]
  challenges: Pair[]
  services: string[]
}

export type Testimonial = { quote: string; author: string; role: string; company: string }

export type Settings = {
  phone: string
  phone2: string
  whatsapp: string
  email: string
  address: string
  hours: string
  heroBadge: string
  heroTitle: string
  heroHighlight: string
  heroTitleEnd: string
  heroText: string
  heroImage: string
  stats: Fact[]
  facebook: string
  twitter: string
  linkedin: string
  instagram: string
}

export type Content = {
  page: PageText
  settings: Settings
  services: Service[]
  projects: Project[]
  testimonials: Testimonial[]
  faqs: { q: string; a: string }[]
}

// ImageKit can resize on the fly, which saves bandwidth
export const sized = (url: string, width: number) =>
  url.startsWith("https://ik.imagekit.io/") ? `${url}?tr=w-${width}` : url

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`
export const waHref = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`
