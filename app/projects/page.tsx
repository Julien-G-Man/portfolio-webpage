'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useMemo, useState } from 'react'
import { Code2, ArrowRight, Filter, X } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ScrollReveal } from '@/components/scroll-reveal'
import { projectCategories, projects } from '@/lib/projects'

const categories = ['All', ...projectCategories]

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      return selectedCategory === 'All' || project.category === selectedCategory
    })
  }, [selectedCategory])

  const hasActiveFilters = selectedCategory !== 'All'

  const clearFilters = () => {
    setSelectedCategory('All')
  }

  return (
    <main className="bg-background">
      <Header />
      {/* Hero Section */}
      <section className="relative h-screen flex items-end overflow-hidden bg-black pt-20">
        <Image
          src="/agent-right.jpeg"
          alt="Projects hero background"
          fill
          className="scale-125 object-cover object-[82%_28%] opacity-45 md:scale-100 md:object-center"
          priority

        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 w-full p-6 md:p-12 mb-20">
          <div className="max-w-6xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/50 rounded-full border border-border/50 mb-6 backdrop-blur-sm">
              <Code2 size={16} className="text-accent" />
              <span className="text-xs font-medium text-accent">Featured Work</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight">
              All Projects
            </h1>
            <p className="text-lg md:text-xl text-white max-w-2xl">
              Real-world applications combining AI, backend or full-stack development, and scalable architecture
            </p>
          </div>
        </div>
      </section>

      {/* Projects Grid */}
      <section className="py-20 bg-secondary/30">
        <div className="max-w-6xl mx-auto px-6 lg:px-12">
          <ScrollReveal className="mb-10">
          <div className="space-y-6 rounded-none border border-border bg-background/80 p-5 shadow-sm backdrop-blur sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
                  <Filter size={16} />
                  Project Filters
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Showing {filteredProjects.length} of {projects.length} projects
                </p>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-none border border-border bg-secondary px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent/50 sm:w-auto"
                >
                  <X size={16} />
                  Clear
                </button>
              )}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Project categories">
              {categories.map((category) => {
                const isSelected = selectedCategory === category

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`h-11 flex-shrink-0 rounded-none border px-4 text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent text-background'
                        : 'border-border bg-secondary text-foreground hover:border-accent/50'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project, index) => (
              <ScrollReveal key={project.slug} delay={Math.min(index * 70, 280)}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border border-border bg-secondary">
                    <Image
                      src={project.image}
                      alt={`${project.title} project preview`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/0" />
                  </div>
                  <div className="pt-5">
                    <div className="mb-3 flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="border-l-2 border-accent pl-2">{project.category}</span>
                    </div>
                    <h3 className="text-xl font-bold leading-tight text-foreground transition-colors group-hover:text-accent">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{project.subtitle}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-accent">
                      View project
                      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>

          {filteredProjects.length === 0 && (
            <ScrollReveal>
            <div className="rounded-none border border-border bg-background p-10 text-center">
              <h2 className="text-2xl font-bold text-foreground">No projects found</h2>
              <p className="mx-auto mt-2 max-w-md text-muted-foreground">
                Try a different category or clear the filter.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-none bg-accent px-5 py-2.5 font-semibold text-background transition-colors hover:bg-accent/90"
              >
                <X size={16} />
                Clear Filters
              </button>
            </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background border-t border-border">
        <ScrollReveal className="max-w-6xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <Link
            href="/"
              className="inline-flex items-center gap-2 px-8 py-3 bg-secondary hover:bg-secondary/80 border border-border text-foreground font-semibold rounded-none transition-all duration-300 hover:shadow-lg"
          >
            <ArrowRight size={18} className="rotate-180" />
            Home
          </Link>
          <a
            href="/?section=contact"
              className="inline-flex items-center gap-2 px-8 py-3 bg-accent hover:bg-accent/90 text-background font-semibold rounded-none transition-all duration-300 hover:shadow-lg"
          >
            Let's Connect
            <ArrowRight size={18} />
          </a>
        </div>
        </ScrollReveal>
      </section>

      <ScrollReveal>
        <Footer />
      </ScrollReveal>
    </main>
  )
}
