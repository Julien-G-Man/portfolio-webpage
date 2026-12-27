'use client'

import { useScrollFocus } from '@/hooks/use-scroll-focus'

const experiences = [
  {
    title: 'Backend Developer',
    company: 'TekNova',
    period: '12/2026  -  Present',
    description: 'Building the backend for TekNova\'s website and content management system in Django. Own the core architecture end to end: database design, REST APIs, authentication, role-based access control and user management, plus content workflows, form submissions, email notifications and integrations.'
  },
  {
    title: 'Co-Founder & CTO',
    company: 'Signova (formerly Project ReL) — Enactus KNUST',
    period: '08/2026  -  Present',
    description: 'Leading technical direction and R&D for Signova, which is building real-time communication between Deaf sign-language users and hearing people. Rebuilt from scratch after rebranding from Project ReL. Finalist (top 7 teams) at the HatchPoint Innovations Challenge, with the final pitch in January 2027.'
  },
  {
    title: 'AI/ML Engineering Fellow',
    company: 'Next Generation of Tech Giants (nGOT Giants)',
    period: '02/2026  -  Present',
    description: 'Fellow at a four-year technology talent accelerator in Accra and Kumasi. In the 10-Day AI/ML & Agentic Systems Sprint (12-hour build days, notebooks to production), built a medical-literature RAG service with LlamaIndex, Pinecone and FastAPI, evaluated on precision and latency, alongside a containerised ETA-prediction service tracked with MLflow and DVC. Also ran LoRA and QLoRA fine-tuning experiments.'
  },
  {
    title: 'Product Engineering Intern',
    company: 'MTN Mobile Money Congo B.',
    period: '11/2025  -  12/2025',
    description: 'Initiated and built a proof-of-concept AI customer-support agent covering 15 MoMo service domains, securing stakeholder buy-in for automated support. Designed a hybrid dense and sparse retrieval pipeline to ground LLM answers in internal documentation, and built async API endpoints with concurrency controls. Worked with product, BI, and operations teams to evaluate and test products in development.'
  },
  {
    title: 'Deputy Head of Technology',
    company: 'Enactus KNUST',
    period: '2025  -  2026',
    description: 'Part of the tech leadership team at Enactus KNUST, supporting the Head of Technology in managing the chapter\'s tech operations. Own the automation and internal tooling side; building systems for mass emails, project data, and member management. Contributed to the chapter website and support other divisions and projects with tech solutions.'
  },
  {
    title: 'International Relations Officer',
    company: 'Science Students\' Association (SCISA) - KNUST',
    period: '01/2026  -  09/2026',
    description: 'Building international connections and representing the association.'
  }
]

export function Experience() {
  const { register } = useScrollFocus()

  return (
    <section id="experience" className="bg-background py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-12">
        {/* Left: stays in place while the roles scroll past */}
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="text-4xl font-bold leading-[1.05] text-foreground lg:text-6xl">Experience</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/75">
            Where I&apos;ve learned by building: an AI internship, student tech teams, and the projects in between.
          </p>
          <div className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            <span>Engineering</span>
            <span>Product</span>
            <span>Leadership</span>
          </div>
        </div>

        {/* Right: the roles */}
        <ol className="border-b border-border">
          {experiences.map((exp, index) => (
            <li key={`${exp.company}-${exp.title}`} className="border-t border-border">
              <div ref={register(index)} className="origin-left py-10 will-change-transform">
                <h3 className="text-2xl font-bold leading-tight text-foreground lg:text-3xl">{exp.title}</h3>
                <p className="mt-2 font-medium text-accent">{exp.company}</p>
                <p className="mt-5 text-lg leading-relaxed text-foreground/75">{exp.description}</p>
                <p className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                  {exp.period.replace(/\s+/g, ' ')}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
