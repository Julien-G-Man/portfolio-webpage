'use client'

import { ArrowUp, Github, Linkedin, Mail, Facebook, Instagram, MessageCircle } from 'lucide-react'
import { HomeSectionLink } from '@/components/home-section-link'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer data-nav-dark className="overflow-hidden border-t border-white/15 bg-[#252525] text-white">
      <div className="max-w-6xl mx-auto px-6 lg:px-12 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-white/65">
              Building AI/ML and agent systems grounded in evidence.
            </p>
            <p className="text-sm text-white/45">© {currentYear}. All rights reserved.</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 font-bold text-white">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <HomeSectionLink
                  sectionId="about"
                    className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-accent"
                >
                  About
                </HomeSectionLink>
              </li>
              <li>
                <HomeSectionLink
                  sectionId="experience"
                    className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-accent"
                >
                  Experience
                </HomeSectionLink>
              </li>
              <li>
                <a
                  href="/projects"
                  className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-accent"
                >
                  Projects
                </a>
              </li>
              <li>
                <HomeSectionLink
                  sectionId="contact"
                    className="inline-flex items-center gap-1 text-white/65 transition-colors hover:text-accent"
                >
                  Contact
                </HomeSectionLink>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 font-bold text-white">Get in Touch</h4>
            <div className="space-y-3 text-sm">
              <a
                href="mailto:juliengmanana@gmail.com"
                className="flex items-center gap-2 text-white/65 transition-colors hover:text-accent"
              >
                <Mail size={16} />
                Email
              </a>
              <a
                href="https://wa.me/2348165113449"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/65 transition-colors hover:text-accent"
              >
                <MessageCircle size={16} />
                WhatsApp
              </a>
              <a
                href="https://linkedin.com/in/julien-glory-manana"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/65 transition-colors hover:text-accent"
              >
                <Linkedin size={16} />
                LinkedIn
              </a>
              <a
                href="https://github.com/Julien-G-Man"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-white/65 transition-colors hover:text-accent"
              >
                <Github size={16} />
                GitHub
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center justify-center gap-4 border-t border-white/15 pt-8 text-sm sm:justify-end">
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Julien-G-Man"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              href="https://linkedin.com/in/julien-glory-manana"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              href="https://facebook.com/julien.g.manana"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="Facebook"
            >
              <Facebook size={20} />
            </a>
            <a
              href="https://instagram.com/julien_g_manana"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="Instagram"
            >
              <Instagram size={20} />
            </a>
            <a
              href="https://wa.me/2348165113449"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="WhatsApp"
            >
              <MessageCircle size={20} />
            </a>
            <a
              href="mailto:juliengmanana@gmail.com"
              className="text-white/65 transition-colors hover:text-accent"
              aria-label="Email"
            >
              <Mail size={20} />
            </a>
          </div>
        </div>

        {/* Large name, cut off by the bottom edge */}
        <div className="mt-12 flex items-end justify-between gap-6">
          <p
            aria-hidden="true"
            className="-mb-[0.18em] select-none text-[clamp(4rem,19vw,16.5rem)] font-black uppercase leading-none tracking-[-0.035em] text-white"
          >
            Julien.
          </p>
          <a
            href="#hero"
            onClick={(event) => {
              event.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="mb-6 grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-white text-black transition-colors hover:bg-accent hover:text-white md:mb-10 md:h-14 md:w-14"
            aria-label="Back to top"
          >
            <ArrowUp size={20} />
          </a>
        </div>
      </div>
    </footer>
  )
}
