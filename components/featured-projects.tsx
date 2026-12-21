'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { featuredProjects, type Project } from '@/lib/projects'

const count = featuredProjects.length

/**
 * On large screens the section is pinned while it scrolls: each stretch of
 * scrolling cross-fades to the next project, and the list on the left
 * follows. Hovering a name also shows that project until scrolling moves on.
 * Smaller screens get the project images one after another.
 */
export function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null)
  const scrollIndex = useRef(0)
  const [scrollActive, setScrollActive] = useState(0)
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? scrollActive

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    let frame = 0
    const update = () => {
      frame = 0
      const scrollable = section.offsetHeight - window.innerHeight
      if (scrollable <= 0) return
      const progress = -section.getBoundingClientRect().top / scrollable
      const index = Math.floor(Math.min(Math.max(progress, 0), 0.9999) * count)
      if (index !== scrollIndex.current) {
        scrollIndex.current = index
        setScrollActive(index)
        setHovered(null)
      }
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

  // Clicking a name scrolls to the point where that project shows, so scroll stays in charge.
  const scrollToProject = (index: number) => {
    const section = sectionRef.current
    if (!section) return
    const scrollable = section.offsetHeight - window.innerHeight
    const sectionTop = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: sectionTop + (scrollable * (index + 0.5)) / count, behavior: 'smooth' })
  }

  return (
    <section id="projects" ref={sectionRef} className="bg-background lg:h-[260vh]">
      <div className="py-20 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:py-0 lg:pt-16">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16 lg:px-12">
          {/* Left: heading and project names */}
          <div>
            <h2 className="text-4xl font-bold leading-[1.05] text-foreground lg:text-6xl">Selected work</h2>

            <ol className="mt-10 hidden border-b border-border lg:block" onPointerLeave={() => setHovered(null)}>
              {featuredProjects.map((project, i) => (
                <li key={project.slug} className="border-t border-border">
                  <button
                    type="button"
                    onClick={() => scrollToProject(i)}
                    onPointerEnter={() => setHovered(i)}
                    aria-current={active === i ? 'true' : undefined}
                    className="flex w-full items-baseline gap-5 py-5 text-left"
                  >
                    <span
                      className={`text-sm font-medium tabular-nums transition-colors duration-300 ${
                        active === i ? 'text-accent' : 'text-muted-foreground'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-3xl font-bold leading-none tracking-[-0.02em] transition-colors duration-300 ${
                        active === i ? 'text-foreground' : 'text-foreground/25 hover:text-foreground/50'
                      }`}
                    >
                      {project.title}
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <Link
              href="/projects"
              className="mt-8 inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              All projects
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {/* Large screens: one panel, cross-fading between projects */}
          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl bg-black lg:block">
            {featuredProjects.map((project, i) => (
              <div
                key={project.slug}
                aria-hidden={active !== i}
                className={`absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                  active === i ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                <ProjectPanel project={project} tabbable={active === i} />
              </div>
            ))}
          </div>

          {/* Smaller screens: the projects one after another */}
          <div className="space-y-6 lg:hidden">
            {featuredProjects.map((project) => (
              <div key={project.slug} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black sm:aspect-[4/3]">
                <ProjectPanel project={project} tabbable />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ProjectPanel({ project, tabbable }: { project: Project; tabbable: boolean }) {
  return (
    <>
      <Image
        src={project.image}
        alt=""
        fill
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 via-50% to-black/25" />
      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8">
        <h3 className="text-3xl font-bold text-white lg:text-4xl">{project.title}</h3>
        <p className="mt-3 max-w-md text-base leading-relaxed text-white/75">{project.blurb ?? project.subtitle}</p>
        <Link
          href={`/projects/${project.slug}`}
          tabIndex={tabbable ? undefined : -1}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-accent hover:text-white"
        >
          View details
          <ArrowRight size={16} />
        </Link>
      </div>
    </>
  )
}
