'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { featuredProjects, type Project } from '@/lib/projects'

export function FeaturedProjects() {
  const [active, setActive] = useState(0)

  return (
    <section id="projects" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
          <h2 className="text-4xl font-bold leading-[1.05] text-foreground lg:text-6xl">Selected work</h2>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            All projects
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {/* Desktop: numbered list on the left, the hovered project's image on the right */}
        <div className="hidden gap-12 md:grid md:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <ol className="self-start border-b border-border">
            {featuredProjects.map((project, i) => (
              <li key={project.slug} className="border-t border-border">
                <Link
                  href={`/projects/${project.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex items-baseline gap-6 py-8"
                >
                  <span
                    className={`text-sm font-medium tabular-nums transition-colors ${
                      active === i ? 'text-accent' : 'text-muted-foreground'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`text-4xl font-bold leading-none tracking-[-0.02em] transition-colors lg:text-5xl ${
                      active === i ? 'text-foreground' : 'text-foreground/30'
                    }`}
                  >
                    {project.title}
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <div className="relative aspect-[4/3] self-start overflow-hidden rounded-2xl bg-black">
            {featuredProjects.map((project, i) => (
              <div
                key={project.slug}
                aria-hidden={active !== i}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  active === i ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                <ProjectPanel project={project} tabbable={active === i} />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile: one image per project, text on the image */}
        <div className="space-y-6 md:hidden">
          {featuredProjects.map((project, i) => (
            <div key={project.slug} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black">
              <span className="absolute left-5 top-5 z-10 text-sm font-medium tabular-nums text-white/70">
                {String(i + 1).padStart(2, '0')}
              </span>
              <ProjectPanel project={project} tabbable />
            </div>
          ))}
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
        sizes="(min-width: 768px) 55vw, 100vw"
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
