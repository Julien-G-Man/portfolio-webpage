'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { featuredProjects, type Project } from '@/lib/projects'
import { useScrollFocus } from '@/hooks/use-scroll-focus'

const number = (index: number) => String(index + 1).padStart(2, '0')

/**
 * The heading and numbered list stay in place on the left while the project
 * images scroll past on the right; the list follows whichever project is in
 * the middle of the screen.
 */
export function FeaturedProjects() {
  const { active, register, scrollTo } = useScrollFocus()

  return (
    <section id="projects" className="bg-background py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-12">
        {/* Left: stays in place while the projects scroll past */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-4xl font-bold leading-[1.05] text-foreground lg:text-6xl">Selected work</h2>

          <ol className="mt-10 hidden border-b border-border lg:block">
            {featuredProjects.map((project, i) => (
              <li key={project.slug} className="border-t border-border">
                <button
                  type="button"
                  onClick={() => scrollTo(i)}
                  aria-current={active === i ? 'true' : undefined}
                  className="flex w-full items-baseline gap-5 py-5 text-left"
                >
                  <span
                    className={`text-sm font-medium tabular-nums transition-colors duration-300 ${
                      active === i ? 'text-accent' : 'text-muted-foreground'
                    }`}
                  >
                    {number(i)}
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

        {/* Right: the projects */}
        <div className="space-y-8 lg:space-y-14">
          {featuredProjects.map((project, i) => (
            <div
              key={project.slug}
              ref={register(i)}
              className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-black will-change-transform sm:aspect-[4/3]"
            >
              <ProjectPanel project={project} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectPanel({ project, index }: { project: Project; index: number }) {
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
      <span className="absolute left-6 top-5 text-sm font-medium tabular-nums text-white/70 lg:left-8 lg:top-7">
        {number(index)}
      </span>
      <div className="absolute inset-x-0 bottom-0 p-6 lg:p-8">
        <h3 className="text-3xl font-bold text-white lg:text-4xl">{project.title}</h3>
        <p className="mt-3 max-w-md text-base leading-relaxed text-white/75">{project.blurb ?? project.subtitle}</p>
        <Link
          href={`/projects/${project.slug}`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:bg-accent hover:text-white"
        >
          View details
          <ArrowRight size={16} />
        </Link>
      </div>
    </>
  )
}
