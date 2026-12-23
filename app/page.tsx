import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import { Services } from "@/components/services"
import { WhyChooseUs } from "@/components/why-choose-us"
import { Process } from "@/components/process"
import { Projects } from "@/components/projects"
import { Testimonials } from "@/components/testimonials"
import { CTASection } from "@/components/cta-section"
import { Contact } from "@/components/contact"
import { FAQ } from "@/components/faq"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Services />
      <WhyChooseUs />
      <Process />
      <Projects />
      <Testimonials />
      <FAQ />
      <CTASection />
      <Contact />
      <Footer />
      <WhatsAppButton />
    </main>
  )
}
