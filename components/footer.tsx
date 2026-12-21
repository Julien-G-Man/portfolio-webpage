'use client'

import { ArrowUp } from 'lucide-react'
import { HomeSectionLink } from '@/components/home-section-link'

const linkClass = 'text-sm text-white/65 transition-colors hover:text-white'
const headingClass = 'mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white'

const social = [
  { label: 'LinkedIn', href: 'https://linkedin.com/in/julien-glory-manana' },
  { label: 'GitHub', href: 'https://github.com/Julien-G-Man' },
  { label: 'Instagram', href: 'https://instagram.com/julien_g_manana' },
  { label: 'Facebook', href: 'https://facebook.com/julien.g.manana' },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="relative overflow-hidden bg-[#0b0b0b] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-16 lg:px-12">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          <div>
            <h4 className={headingClass}>Contact</h4>
            <ul className="space-y-2">
              <li>
                <a href="mailto:juliengmanana@gmail.com" className={linkClass}>juliengmanana@gmail.com</a>
              </li>
              <li>
                <a href="https://wa.me/2348165113449" target="_blank" rel="noopener noreferrer" className={linkClass}>WhatsApp</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className={headingClass}>Social</h4>
            <ul className="space-y-2">
              {social.map((item) => (
                <li key={item.label}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className={headingClass}>Work</h4>
            <ul className="space-y-2">
              <li><a href="/projects" className={linkClass}>All projects</a></li>
              <li><HomeSectionLink sectionId="experience" className={linkClass}>Experience</HomeSectionLink></li>
              <li><HomeSectionLink sectionId="skills" className={linkClass}>Skills</HomeSectionLink></li>
              <li><HomeSectionLink sectionId="about" className={linkClass}>About</HomeSectionLink></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <p className="text-sm leading-relaxed text-white/65">Building AI/ML and agent systems grounded in evidence.</p>
            <p className="mt-4 text-xs text-white/40">© {currentYear} Julien Glory Manana</p>
          </div>
        </div>

        {/* Wordmark, cut off by the bottom edge */}
        <div className="relative mt-16 flex items-end justify-between gap-6">
          <p
            aria-hidden="true"
            className="-mb-[0.18em] select-none text-[clamp(4.5rem,21.5vw,21rem)] font-black uppercase leading-none tracking-[-0.035em] text-white"
          >
            Julien.
          </p>
          <a
            href="#hero"
            onClick={(event) => {
              event.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="mb-6 grid h-12 w-12 flex-shrink-0 place-items-center bg-white text-black transition-colors hover:bg-accent hover:text-white md:mb-10 md:h-14 md:w-14"
            aria-label="Back to top"
          >
            <ArrowUp size={20} />
          </a>
        </div>
      </div>
    </footer>
  )
}
