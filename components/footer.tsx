"use client"

import { useContent } from "@/components/content-provider"
import { motion } from "framer-motion"
import { telHref } from "@/lib/types"
import Link from "next/link"
import { Facebook, Twitter, Linkedin, Instagram } from "lucide-react"

const footerLinks = {
  company: [
    { label: "About Us", href: "/#why-us" },
    { label: "Our Process", href: "/#process" },
    { label: "Projects", href: "/#projects" },
    { label: "Contact", href: "/#contact" },
  ],
  legal: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
}

export function Footer() {
  const { settings, services } = useContent()
  const serviceLinks = services.map((s) => ({ label: s.title, href: `/services/${s.slug}` }))
  const socialLinks = [
    { icon: Facebook, href: settings.facebook, label: "Facebook" },
    { icon: Twitter, href: settings.twitter, label: "Twitter" },
    { icon: Linkedin, href: settings.linkedin, label: "LinkedIn" },
    { icon: Instagram, href: settings.instagram, label: "Instagram" },
  ].filter((s) => s.href)
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-12 h-12 bg-primary rounded flex items-center justify-center">
                <span className="font-serif text-xl font-bold text-primary-foreground">
                  STGC
                </span>
              </div>
              <div>
                <p className="font-serif text-lg font-bold text-foreground leading-tight">
                  STGC
                </p>
                <p className="text-xs text-muted-foreground">
                  Transport & Contracting
                </p>
              </div>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              Your trusted partner for transport and contracting solutions across
              the UAE. From foundation to finish — we move, we build, we clear.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Services Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h4 className="font-serif text-lg font-bold text-foreground mb-6">
              Our Services
            </h4>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Company Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h4 className="font-serif text-lg font-bold text-foreground mb-6">
              Company
            </h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h4 className="font-serif text-lg font-bold text-foreground mb-6">
              Contact Us
            </h4>
            <div className="space-y-4 text-sm">
              <p className="text-muted-foreground">
                <span className="block text-foreground font-medium">Address:</span>
                {settings.address}
              </p>
              <div className="text-muted-foreground">
                <span className="block text-foreground font-medium">Phone:</span>
                {[settings.phone, settings.phone2].filter(Boolean).map((phone) => (
                  <a key={phone} href={telHref(phone)} className="block hover:text-primary transition-colors">
                    {phone}
                  </a>
                ))}
              </div>
              <p className="text-muted-foreground">
                <span className="block text-foreground font-medium">Email:</span>
                <a href={`mailto:${settings.email}`} className="hover:text-primary transition-colors">
                  {settings.email}
                </a>
              </p>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} STGC. All rights reserved.
          </p>
          <div className="flex gap-6">
            {footerLinks.legal.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-muted-foreground hover:text-primary transition-colors text-sm"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
