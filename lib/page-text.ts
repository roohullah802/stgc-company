// Every editable text on the landing page. The dashboard form is built from this list.
export const pageFields = [
  { section: "Services section", fields: [
    ["servicesEyebrow", "Small heading", "What We Do"],
    ["servicesTitle", "Heading", "Comprehensive Services for Every Industry Need"],
    ["servicesText", "Text", "From foundation to finish — we move, we build, we clear. Choose a service to see what is included."],
    ["helpTitle", "Orange box heading", "Not sure which service you need?"],
    ["helpText", "Orange box text", "Describe the job and we will suggest the right team, vehicles and schedule."],
  ] },
  { section: "Why STGC section", fields: [
    ["whyEyebrow", "Small heading", "Why Choose Us"],
    ["whyTitle", "Heading", "Your Trusted Partner in Transport & Contracting"],
    ["whyText1", "First paragraph", "Since 2020, STGC has been delivering safe, reliable, and cost-effective solutions in transport and general contracting across the UAE. Our founder has extensive experience in project management, site supervision, and operational coordination."],
    ["whyText2", "Second paragraph", "We combine decades of industry expertise with a fully licensed and insured fleet to deliver excellence in every project. From high-rise building construction to infrastructure, from large-scale demolitions to complex material transport — we are your trusted partner in progress."],
    ["whyYears", "Badge number", "5+"],
    ["whyYearsLabel", "Badge label", "Years"],
    ["modelsEyebrow", "Business model small heading", "Business Model"],
    ["modelsTitle", "Business model heading", "Flexible Solutions for Every Need"],
  ] },
  { section: "Process section", fields: [
    ["processEyebrow", "Small heading", "How We Work"],
    ["processTitle", "Heading", "Our Proven Process"],
    ["processText", "Text", "A streamlined approach that ensures every project is completed efficiently, safely, and to the highest standards."],
  ] },
  { section: "Projects section", fields: [
    ["projectsEyebrow", "Small heading", "Our Work"],
    ["projectsTitle", "Heading", "Recent Projects & Experience"],
    ["projectsText", "Text", "Work delivered in Abu Dhabi and Dubai. Select a project to see its scope and site conditions."],
  ] },
  { section: "Testimonials and FAQ headings", fields: [
    ["testimonialsEyebrow", "Testimonials small heading", "Testimonials"],
    ["testimonialsTitle", "Testimonials heading", "What Our Clients Say"],
    ["testimonialsText", "Testimonials text", "Trusted by leading companies across the UAE for our commitment to excellence."],
    ["faqEyebrow", "FAQ small heading", "FAQ"],
    ["faqTitle", "FAQ heading", "Common Questions"],
  ] },
  { section: "Call to action box", fields: [
    ["ctaEyebrow", "Small heading", "Start Your Project Today"],
    ["ctaTitle", "Heading (first part)", "Need Reliable Contracting &"],
    ["ctaHighlight", "Heading (highlighted part)", "Transport Services?"],
    ["ctaText", "Text", "Contact us today for a free consultation and quote. Our team is ready to help you with your next project, big or small."],
  ] },
  { section: "Contact and footer", fields: [
    ["contactEyebrow", "Contact small heading", "Contact Us"],
    ["contactTitle", "Contact heading", "Get in Touch"],
    ["contactText", "Contact text", "Ready to discuss your project? Fill out the form below or reach out directly. We respond to all inquiries within 24 hours."],
    ["footerText", "Footer text", "Your trusted partner for transport and contracting solutions across the UAE. From foundation to finish — we move, we build, we clear."],
  ] },
] as const

export type TextKey = (typeof pageFields)[number]["fields"][number][0]
type Item = { title: string; description: string }
export type PageText = Record<TextKey, string> & { whyImage: string; features: Item[]; models: Item[]; steps: Item[] }

export const defaultPage: PageText = {
  ...(Object.fromEntries(pageFields.flatMap((s) => s.fields.map(([key, , value]) => [key, value]))) as Record<TextKey, string>),
  whyImage: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?q=80&w=1200",
  features: [
    { title: "Reliability", description: "Our fleet is always in top condition with experienced management and a reliable transport network." },
    { title: "On-Time Completion", description: "We consistently deliver projects on time through strong planning, teamwork, and efficient operations." },
    { title: "Competitive Pricing", description: "Cost-effective solutions without compromising on quality. Flexible contracts from daily to annual." },
    { title: "24/7 Support", description: "Our technical team is available around the clock for maintenance, repairs, and emergency support." },
  ],
  models: [
    { title: "Short-Term Rental", description: "Flexible equipment and transport solutions for urgent project needs and emergency site requirements." },
    { title: "Long-Term Contract", description: "Comprehensive contracting and logistics support for multi-year building and infrastructure projects." },
    { title: "Add-On Services", description: "Fully managed services including skilled operators, on-site maintenance, and equipment insurance coverage." },
  ],
  steps: [
    { title: "Consultation & Site Visit", description: "We begin with a thorough consultation to understand your needs, followed by an on-site assessment to evaluate requirements." },
    { title: "Planning & Approval", description: "Our team develops a comprehensive plan, handles all necessary permits, and ensures full regulatory compliance." },
    { title: "Execution", description: "With everything in place, we execute the project with precision, maintaining safety and quality at every step." },
    { title: "Delivery", description: "We complete the project on time and to specification, with full documentation and post-project support." },
  ],
}
