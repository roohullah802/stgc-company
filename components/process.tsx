"use client"

import { useContent } from "@/components/content-provider"
import { motion } from "framer-motion"
import { MessageSquare, ClipboardList, Hammer, CheckCircle } from "lucide-react"

const icons = [MessageSquare, ClipboardList, Hammer, CheckCircle]

export function Process() {
  const { page } = useContent()
  const steps = page.steps.map((s, i) => ({ ...s, icon: icons[i % icons.length], number: String(i + 1).padStart(2, "0") }))
  return (
    <section id="process" className="py-24 bg-card/50">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="text-primary font-medium text-sm tracking-wider uppercase">{page.processEyebrow}</span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-4 mb-6 text-balance">{page.processTitle}</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">{page.processText}</p>
        </motion.div>

        <div className="relative">
          {/* Timeline Line */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-border" />
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className="relative"
              >
                {/* Step Card */}
                <div className="bg-background border border-border rounded-lg p-6 h-full hover:border-primary/30 transition-colors">
                  {/* Number Badge */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="relative">
                      <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center relative z-10">
                        <span className="font-serif text-xl font-bold text-primary-foreground">
                          {step.number}
                        </span>
                      </div>
                      {/* Connector dot for desktop */}
                      <div className="hidden lg:block absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-4 h-4 bg-primary rounded-full" />
                    </div>
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <step.icon className="w-5 h-5 text-primary" />
                    </div>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-foreground mb-3">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
