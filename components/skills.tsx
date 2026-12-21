'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

type SkillCategory = {
  /** Short red label above the title. */
  kicker: string
  category: string
  skills: string[]
  image: string
}

const skillCategories: SkillCategory[] = [
  {
    kicker: 'Agents',
    category: 'Agentic Engineering',
    skills: [
      'LLMs',
      'Ollama (local models)',
      'LangChain / LangGraph',
      'MCP',
      'Tool Calling & Structured Output',
      'RAG',
      'Hybrid Search (BM25 + Vectors)',
      'Rank Fusion & Reranking',
      'Embeddings / Sentence Transformers',
      'Qdrant · pgvector · Pinecone',
      'Neo4j Knowledge Graphs',
      'Docling'
    ],
    image: '/keystone-code.jpg'
  },
  {
    kicker: 'Models',
    category: 'Machine Learning',
    skills: ['NumPy', 'pandas', 'scikit-learn', 'Hugging Face Transformers', 'PyTorch (fine-tuning)', 'LoRA / QLoRA', 'MLflow', 'Backprop & Autodiff from Scratch'],
    image: '/mlp-train.jpg'
  },
  {
    kicker: 'Backend',
    category: 'Backend & Data',
    skills: ['FastAPI', 'Django / DRF', 'Spring Boot', 'PostgreSQL', 'Redis', 'SQLAlchemy', 'Pydantic', 'WebSockets'],
    image: '/ai_silicon.jpg'
  },
  {
    kicker: 'Code',
    category: 'Languages',
    skills: ['Python', 'Java', 'C++', 'SQL', 'JavaScript'],
    image: '/python-code.jpg'
  },
  {
    kicker: 'Ship',
    category: 'DevOps & Tools',
    skills: ['Git', 'GitHub Actions', 'Docker', 'Postman', 'pytest', 'uv / Poetry'],
    image: '/github-profile.jpg'
  }
]

const count = skillCategories.length

const number = (index: number) => `${String(index + 1).padStart(2, '0')}.`

/**
 * On md+ screens the section is several screens tall and its content is pinned.
 * Scrolling down through it opens each panel in turn, left to right; once the
 * last panel is open, the page carries on scrolling. Moving the pointer over
 * a panel also opens it. Phones get stacked cards.
 */
export function Skills() {
  const sectionRef = useRef<HTMLElement>(null)
  const [scrollActive, setScrollActive] = useState(0)
  // A panel the pointer is over; it wins until scrolling moves on to another panel.
  const [hovered, setHovered] = useState<number | null>(null)
  const active = hovered ?? scrollActive
  const scrollIndex = useRef(0)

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

  // Clicking a panel scrolls to the point where that panel is open, so scroll stays the only driver.
  const scrollToPanel = (index: number) => {
    const section = sectionRef.current
    if (!section) return
    const scrollable = section.offsetHeight - window.innerHeight
    const sectionTop = section.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: sectionTop + (scrollable * (index + 0.5)) / count, behavior: 'smooth' })
  }

  return (
    <section id="skills" ref={sectionRef} className="bg-background md:h-[370vh]">
      <div className="py-20 md:sticky md:top-0 md:flex md:h-screen md:flex-col md:justify-center md:py-0 md:pt-20">
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-12">
          {/* Section Header */}
          <div className="mb-12 md:mb-8">
            <h2 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">Skills & Tools</h2>
            <p className="text-lg text-muted-foreground">What I've picked up so far, and keep adding to</p>
          </div>

          {/* Desktop: scroll-driven panels */}
          <div
            onPointerLeave={() => setHovered(null)}
            className="hidden h-[min(58vh,540px)] min-h-[380px] gap-3 md:flex"
          >
            {skillCategories.map((item, index) => {
              const isActive = index === active
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => scrollToPanel(index)}
                  onPointerMove={(event) => {
                    // Only real pointer movement: the browser also fires moves when panels resize under a still cursor.
                    if (event.pointerType === 'mouse' && (event.movementX || event.movementY)) setHovered(index)
                  }}
                  aria-expanded={isActive}
                  className={`group relative min-w-0 basis-0 overflow-hidden rounded-2xl border text-left transition-[flex-grow,border-color] duration-500 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive ? 'grow-[5] border-accent/60' : 'grow border-border'
                  }`}
                >
                  <Image src={item.image} alt="" fill sizes="(min-width: 768px) 50vw, 1px" className="object-cover" />
                  <div className={`absolute inset-0 transition-colors duration-500 ${isActive ? 'bg-black/65' : 'bg-black/80'}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                  <span
                    className={`absolute left-4 top-4 font-light leading-none text-white/85 transition-[font-size] duration-500 motion-reduce:transition-none lg:left-5 lg:top-5 ${
                      isActive ? 'text-5xl lg:text-6xl' : 'text-3xl lg:text-4xl'
                    }`}
                  >
                    {number(index)}
                  </span>

                  {/* Collapsed: title runs bottom to top so it fits a narrow panel */}
                  <div
                    aria-hidden="true"
                    className={`absolute bottom-5 left-1/2 flex -translate-x-1/2 rotate-180 items-center gap-3 whitespace-nowrap transition-opacity duration-300 [writing-mode:vertical-rl] motion-reduce:transition-none ${
                      isActive ? 'opacity-0' : 'opacity-100 delay-200'
                    }`}
                  >
                    <span className="text-lg font-bold text-white">{item.category}</span>
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-accent">{item.kicker}</span>
                  </div>

                  {/* Open: title and skills */}
                  <div
                    className={`absolute bottom-0 left-0 w-[min(100%,36rem)] min-w-[24rem] p-5 transition-opacity duration-300 motion-reduce:transition-none lg:p-6 ${
                      isActive ? 'opacity-100 delay-200' : 'pointer-events-none opacity-0'
                    }`}
                  >
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-accent">{item.kicker}</p>
                    <h3 className="text-2xl font-bold leading-tight text-white lg:text-3xl">{item.category}</h3>
                    <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2">
                      {item.skills.map((skill) => (
                        <li key={skill} className="flex items-start gap-2 text-sm font-medium text-white/90">
                          <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 bg-accent" />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Mobile: stacked cards */}
          <div className="space-y-4 md:hidden">
            {skillCategories.map((item, index) => (
              <div key={item.category} className="relative overflow-hidden rounded-2xl border border-border p-6">
                <Image src={item.image} alt="" fill sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-black/75" />
                <div className="relative">
                  <div className="flex items-baseline justify-between gap-4">
                    <div>
                      <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-accent">{item.kicker}</p>
                      <h3 className="text-2xl font-bold text-white">{item.category}</h3>
                    </div>
                    <span className="text-4xl font-light text-white/70">{number(index)}</span>
                  </div>
                  <ul className="mt-5 space-y-2">
                    {item.skills.map((skill) => (
                      <li key={skill} className="flex items-start gap-2 text-sm font-medium text-white/90">
                        <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 bg-accent" />
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
