'use client'

import { Briefcase, Download, FolderGit2, Mail, Menu, User, X, Zap } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { HomeSectionLink } from '@/components/home-section-link'

const CV_PATH = '/Julien-Glory-Manana-Resume-June-2026.pdf'

type NavItem = {
  label: string
  icon: LucideIcon
  /** Home-page section this item scrolls to. */
  sectionId: string
  /** Set when the item opens its own page instead of scrolling. */
  href?: string
}

const navItems: NavItem[] = [
  { label: 'About', icon: User, sectionId: 'about' },
  { label: 'Projects', icon: FolderGit2, sectionId: 'projects', href: '/projects' },
  { label: 'Experience', icon: Briefcase, sectionId: 'experience' },
  { label: 'Skills', icon: Zap, sectionId: 'skills' },
  { label: 'Contact', icon: Mail, sectionId: 'contact' },
]

/** The last home-page section whose top has passed the middle of the viewport. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let frame = 0
    const update = () => {
      frame = 0
      const middle = window.innerHeight * 0.5
      let current: string | null = null
      for (const item of navItems) {
        const element = document.getElementById(item.sectionId)
        if (element && element.getBoundingClientRect().top <= middle) current = item.sectionId
      }
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [enabled])

  return active
}

/**
 * Whether the page behind the logo is dark. Dark areas carry a data-nav-dark
 * attribute (hero, About, Contact, footer, the projects page hero); the light
 * end of a blend into a light section carries data-nav-light.
 */
function useLogoOnDark() {
  const [onDark, setOnDark] = useState(true)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const below = document
        .elementsFromPoint(48, 40)
        .find((element) => !element.closest('header'))
      // The nearest marked area decides; data-nav-light marks the light end of a blend inside a dark section.
      const zone = below?.closest('[data-nav-dark], [data-nav-light]')
      setOnDark(Boolean(zone?.hasAttribute('data-nav-dark')))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return onDark
}

/** How far down the page before the bar starts hiding, in pixels. */
const HIDE_AFTER = 120
/** Scroll movement ignored as jitter, in pixels. */
const SCROLL_JITTER = 6

/** Hides the bar while scrolling down and brings it back on any scroll up. */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      if (Math.abs(y - last) < SCROLL_JITTER) return
      setHidden(y > last && y > HIDE_AFTER)
      last = y
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return hidden
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const activeSection = useActiveSection(isHome)
  const logoOnDark = useLogoOnDark()
  const scrolledAway = useHideOnScroll()
  const hidden = scrolledAway && !isOpen

  const isActive = (item: NavItem) =>
    isHome ? activeSection === item.sectionId : Boolean(item.href && pathname.startsWith(item.href))

  const pill = 'rounded-full border border-white/10 bg-neutral-900/85 shadow-lg shadow-black/20 backdrop-blur-md'

  return (
    <header
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-transform duration-300 ease-out motion-reduce:transition-none ${
        hidden ? '-translate-y-[130%]' : 'translate-y-0'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 pt-4 lg:px-6">
        <HomeSectionLink
          sectionId="hero"
          className={`pointer-events-auto py-2 font-[family-name:var(--font-script)] text-3xl leading-none transition-colors duration-300 md:text-4xl ${
            logoOnDark ? 'text-white' : 'text-accent'
          }`}
        >
          Julien G. Manana
        </HomeSectionLink>

        {/* Desktop navigation */}
        <div className={`pointer-events-auto hidden items-center gap-1 p-1.5 lg:flex ${pill}`}>
          {navItems.map((item) => {
            const Icon = item.icon
            const className = `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              isActive(item) ? 'bg-white/15 text-white' : 'text-white/65 hover:text-white'
            }`
            const content = (
              <>
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </>
            )
            return item.href ? (
              <a key={item.label} href={item.href} className={className}>
                {content}
              </a>
            ) : (
              <HomeSectionLink key={item.label} sectionId={item.sectionId} className={className}>
                {content}
              </HomeSectionLink>
            )
          })}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href={CV_PATH}
            download
            className="hidden items-center gap-3 rounded-full bg-neutral-100 py-1.5 pl-1.5 pr-5 text-sm font-semibold text-neutral-900 shadow-lg shadow-black/20 transition-colors hover:bg-white sm:inline-flex"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-neutral-900 text-white">
              <Download size={16} aria-hidden="true" />
            </span>
            Download CV
          </a>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`grid h-12 w-12 place-items-center text-white lg:hidden ${pill}`}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      {isOpen && (
        <div className="pointer-events-auto absolute right-4 top-full mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-3xl border border-white/10 bg-neutral-900/95 p-2 shadow-2xl backdrop-blur-md lg:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const className = `inline-flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition-colors ${
                isActive(item) ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
              const content = (
                <>
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </>
              )
              return item.href ? (
                <a key={item.label} href={item.href} onClick={() => setIsOpen(false)} className={className}>
                  {content}
                </a>
              ) : (
                <HomeSectionLink key={item.label} sectionId={item.sectionId} onNavigate={() => setIsOpen(false)} className={className}>
                  {content}
                </HomeSectionLink>
              )
            })}
            <a
              href={CV_PATH}
              download
              className="mt-1 inline-flex items-center gap-3 rounded-full bg-neutral-100 py-1.5 pl-1.5 pr-5 text-sm font-semibold text-neutral-900"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-neutral-900 text-white">
                <Download size={16} aria-hidden="true" />
              </span>
              Download CV
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
