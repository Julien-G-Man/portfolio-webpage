'use client'

import { Briefcase } from 'lucide-react'

const experiences = [
  {
    title: 'Technical Lead',
    company: 'Project ReL — Enactus KNUST',
    period: '08/2026  -  Present',
    location: 'Kumasi, Ghana',
    description: 'Leading product and technical development of an accessible educational platform for Deaf and hard-of-hearing students. The work combines accessible learning materials, sign-language learning support, AI-powered tutoring, and a focus on educational inclusion.',
    highlights: ['Technical Leadership', 'Product Leadership', 'Accessible EdTech', 'Sign-Language Learning', 'AI Tutoring', 'Educational Inclusion']
  },
  {
    title: 'AI/ML Engineering Fellow',
    company: 'Next Generation of Tech Giants (nGOT Giants)',
    period: '02/2026  -  Present',
    location: 'Kumasi, Ghana',
    description: 'Hands-on engineering work across retrieval-augmented generation, semantic retrieval and recommendation systems, intelligent agents, and applied machine learning projects. I have also run fine-tuning experiments using LoRA and QLoRA approaches while learning how these systems behave in practice.',
    highlights: ['RAG', 'Semantic Retrieval', 'Recommendation Systems', 'Intelligent Agents', 'LoRA & QLoRA', 'Applied Machine Learning', 'Software Engineering']
  },
  {
    title: 'Product Engineering Intern',
    company: 'MTN Mobile Money Congo B.',
    period: '11/2025  -  12/2025',
    location: 'Brazzaville, Republic of Congo',
    description: 'Initiated and built a proof-of-concept AI customer-support agent covering 15 MoMo service domains, securing stakeholder buy-in for automated support. Designed a hybrid dense and sparse retrieval pipeline to ground LLM answers in internal documentation, and built async API endpoints with concurrency controls. Worked with product, BI, and operations teams to evaluate and test products in development.',
    highlights: ['AI Support Agent', 'Hybrid Retrieval', 'LLM Grounding', 'Async APIs', 'Proof of Concept', 'Cross-functional Collaboration']
  },
  {
    title: 'Deputy Head of Technology',
    company: 'Enactus KNUST',
    period: '2025  -  2026',
    location: 'Kumasi, Ghana',
    description: 'Part of the tech leadership team at Enactus KNUST, supporting the Head of Technology in managing the chapter\'s tech operations. Own the automation and internal tooling side; building systems for mass emails, project data, and member management. Contributed to the chapter website and support other divisions and projects with tech solutions.',
    highlights: ['Team Leadership', 'Internal Tooling', 'Automation Tools', 'Website Development', 'Cross-division Support']
  },
  {
    title: 'International Relations Officer',
    company: 'Science Students\' Association (SCISA) - KNUST',
    period: '01/2026  -  09/2026',
    location: 'Kumasi, Ghana',
    description: 'Building international connections and representing the association.',
    highlights: ['Communication', 'Diplomacy', 'Networking']
  }
]

export function Experience() {
  return (
    <section id="experience" className="bg-background py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-12">
        {/* Left: stays in place while the roles scroll past */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1">
            <Briefcase size={16} className="text-accent" />
            <span className="text-xs font-medium text-accent">Professional Journey</span>
          </div>
          <h2 className="text-4xl font-bold leading-[1.05] text-foreground lg:text-6xl">Experience</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/75">
            Where I&apos;ve put the work in: building AI systems in industry, leading product and engineering on a team, and growing through a hands-on AI/ML fellowship.
          </p>
          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span>Engineering</span>
            <span>Product</span>
            <span>Leadership</span>
          </div>
        </div>

        {/* Right: the roles */}
        <ol className="border-b border-border">
          {experiences.map((exp) => (
            <li key={`${exp.company}-${exp.title}`} className="border-t border-border py-10 first:pt-10">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                {exp.period.replace(/\s+/g, ' ')} · {exp.location}
              </p>
              <h3 className="mt-3 text-2xl font-bold leading-tight text-foreground lg:text-3xl">{exp.title}</h3>
              <p className="mt-1 font-medium text-accent">{exp.company}</p>
              <p className="mt-4 text-lg leading-relaxed text-foreground/75">{exp.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                {exp.highlights.map((highlight) => (
                  <span
                    key={highlight}
                    className="relative pl-3 text-xs font-medium text-foreground/75 before:absolute before:left-0 before:top-1/2 before:h-1 before:w-1 before:-translate-y-1/2 before:bg-accent"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
