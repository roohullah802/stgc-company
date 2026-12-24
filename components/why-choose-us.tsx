"use client"

import { useContent } from "@/components/content-provider"
import { motion } from "framer-motion"
import { ShieldCheck, Clock, DollarSign, Headphones } from "lucide-react"

const icons = [ShieldCheck, Clock, DollarSign, Headphones]

export function WhyChooseUs() {
  const { page } = useContent()
  const features = page.features.map((f, i) => ({ ...f, icon: icons[i % icons.length] }))
  return (
    <section id="why-us" className="overflow-x-clip py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-primary font-medium text-sm tracking-wider uppercase">{page.whyEyebrow}</span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6 text-balance">{page.whyTitle}</h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">{page.whyText1}</p>
            <p className="text-muted-foreground leading-relaxed mb-8">{page.whyText2}</p>
            <div className="relative">
              <div 
                className="aspect-video rounded-lg overflow-hidden bg-cover bg-center"
                style={{
                  backgroundImage: `url('${page.whyImage}')`,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-background/80 to-transparent" />
              </div>
              <div className="absolute -bottom-6 -right-2 lg:-right-6 w-32 h-32 bg-primary rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <p className="font-serif text-3xl font-bold text-primary-foreground">{page.whyYears}</p>
                  <p className="text-xs text-primary-foreground/80">{page.whyYearsLabel}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Features Grid */}
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group p-6 bg-card rounded-lg border border-border/50 hover:border-primary/30 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-serif text-lg font-bold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Business Model Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <span className="text-primary font-medium text-sm tracking-wider uppercase">{page.modelsEyebrow}</span>
          <h3 className="font-serif text-2xl md:text-3xl font-bold text-foreground mt-4 mb-4">{page.modelsTitle}</h3>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {page.models.map((model, index) => (
            <motion.div
              key={model.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-6 bg-card rounded-lg border border-border/50 hover:border-primary/30 transition-all text-center"
            >
              <h4 className="font-serif text-lg font-bold text-foreground mb-3">
                {model.title}
              </h4>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {model.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
