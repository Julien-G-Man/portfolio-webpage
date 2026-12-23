import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Play } from 'lucide-react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { getAllProjectSlugs, getProject, projects } from '@/lib/projects'

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)

  if (!project) {
    return {}
  }

  return {
    title: `${project.title} | Projects - Julien Glory Manana`,
    description: project.summary,
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
    openGraph: {
      title: project.title,
      description: project.summary,
      type: 'article',
      images: [
        {
          url: project.image,
          alt: `${project.title} project preview`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: project.title,
      description: project.summary,
      images: [project.image],
    },
  }
}

function getRelatedProjects(currentSlug: string) {
  return projects.filter((project) => project.slug !== currentSlug).slice(0, 3)
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)

  if (!project) notFound()

  return (
    <main className="bg-background">
      <Header />
      <section className="border-b border-border bg-secondary/30 px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-start">
          <div className="order-1 lg:order-1">
            <Link href="/projects" className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent/80">
              <ArrowLeft size={16} />
              Back to projects
            </Link>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight text-foreground md:text-6xl">{project.title}</h1>
            <div className="mt-8 h-1 w-20 bg-accent" />
          </div>
          <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-black lg:order-2 lg:row-span-2">
            <Image src={project.image} alt={`${project.title} project preview`} fill priority className="object-cover" />
          </div>
          <p className="order-3 max-w-2xl text-xl leading-relaxed text-foreground/80 lg:col-start-1 lg:row-start-2">
            {project.summary}
          </p>
          <div className="order-4 flex flex-wrap gap-3 lg:col-span-2">
            {project.github !== '#' && <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 font-semibold text-background"><Github size={17} /> Repository</a>}
            {project.live !== '#' && <a href={project.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-3 font-semibold text-foreground"><ArrowUpRight size={17} /> Live project</a>}
            {/* A full page load, not <Link>: the playground's isolation headers only apply to a fresh document. */}
            {project.playground && <a href={project.playground} className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 font-semibold text-background"><Play size={17} /> Try it in the playground</a>}
          </div>
        </div>
      </section>

      <section className="px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 border-b border-border pb-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-accent">Project overview</p>
              <h2 className="text-3xl font-bold text-foreground">What I built</h2>
            </div>
            <div>
              <p className="text-lg leading-relaxed text-foreground/80">{project.description}</p>
              <div className="mt-8 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Category</p>
                  <p className="mt-2 font-semibold text-foreground">{project.category}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Timeline</p>
                  <p className="mt-2 font-semibold text-foreground">{project.date}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Scope</p>
                  <p className="mt-2 font-semibold text-foreground">{project.technologies.length} technologies</p>
                </div>
              </div>
            </div>
          </div>

          {project.diagram && (
            <div className="border-b border-border py-16">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-accent">System design</p>
              <h3 className="text-3xl font-bold text-foreground">Architecture</h3>
              <figure className="mt-8">
                <a href={project.diagram.src} target="_blank" rel="noopener noreferrer" className="block overflow-x-auto rounded-2xl border border-border bg-secondary/30 p-4 md:p-8">
                  <picture>
                    {project.diagram.mobileSrc && <source media="(min-width: 768px)" srcSet={project.diagram.src} />}
                    {/* eslint-disable-next-line @next/next/no-img-element -- SVG diagrams need no optimisation */}
                    <img src={project.diagram.mobileSrc ?? project.diagram.src} alt={project.diagram.alt} className="mx-auto h-auto w-full max-w-5xl" loading="lazy" />
                  </picture>
                </a>
                {project.diagram.caption && <figcaption className="mt-4 text-sm leading-relaxed text-muted-foreground">{project.diagram.caption}</figcaption>}
              </figure>
            </div>
          )}

          <div className="grid gap-10 border-b border-border py-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-accent">Delivery notes</p>
              <h3 className="text-3xl font-bold text-foreground">Highlights</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">The practical work, decisions, and working systems that shaped this project.</p>
            </div>
            <ul className="grid content-start gap-x-10 gap-y-6 sm:grid-cols-2">
              {project.highlights.map((highlight) => <li key={highlight} className="border-l-2 border-accent pl-4 leading-relaxed text-foreground/80">{highlight}</li>)}
            </ul>
          </div>

          <div className="grid gap-10 pt-16 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-accent">Technical foundation</p>
              <h3 className="text-3xl font-bold text-foreground">Built with</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">The tools and platforms used to move the idea from concept to a working project.</p>
            </div>
            <div className="flex content-start flex-wrap gap-3">
              {project.technologies.map((technology) => <span key={technology} className="rounded-full border border-border bg-secondary px-4 py-2 text-sm font-medium text-foreground">{technology}</span>)}
            </div>
          </div>

          <section className="border-t border-border pt-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-accent">Keep exploring</p>
                <h2 className="text-3xl font-bold text-foreground">Other projects</h2>
              </div>
              <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent/80">
                View all projects
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:gap-8 md:overflow-visible md:pb-0">
              {getRelatedProjects(project.slug).map((relatedProject) => (
                <Link key={relatedProject.slug} href={`/projects/${relatedProject.slug}`} className="group block min-w-[82%] snap-start sm:min-w-[48%] md:min-w-0">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-secondary">
                    <Image
                      src={relatedProject.image}
                      alt={`${relatedProject.title} project preview`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">{relatedProject.category}</p>
                    <h3 className="mt-2 text-lg font-bold leading-tight text-foreground transition-colors group-hover:text-accent">
                      {relatedProject.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{relatedProject.date}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>
      <Footer />
    </main>
  )
}
