'use client'

import { useEffect, useRef, useState } from 'react'

const statement =
  "Two years turning curiosity into working AI: agents that use tools, retrieval that cites its sources, and the backends that keep them running. From Congo to Kumasi, studying Computer Science at KNUST as a Mastercard Foundation Scholar, and building for problems people actually face."

const words = statement.split(' ')

/**
 * The statement is pinned while the visitor scrolls through a taller section,
 * and its words light up one by one with scroll progress.
 */
export function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLit(words.length)
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const scrollable = section.offsetHeight - window.innerHeight
      if (scrollable <= 0) return
      const progress = Math.min(Math.max(-section.getBoundingClientRect().top / scrollable, 0), 1)
      // Finish lighting a little before the pin releases, so the full text is readable for a moment.
      setLit(Math.round(Math.min(progress / 0.85, 1) * words.length))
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

  return (
    <section id="about" ref={sectionRef} data-nav-dark className="relative h-[220vh] bg-[#1a1a1a]">
      <div className="sticky top-0 flex h-screen items-center">
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-12">
          <p className="sr-only">{statement}</p>
          <p
            aria-hidden="true"
            className="max-w-5xl text-3xl font-semibold leading-[1.15] tracking-[-0.02em] sm:text-4xl lg:text-[3.4rem]"
          >
            {words.map((word, index) => (
              <span
                key={index}
                className={`transition-colors duration-300 motion-reduce:transition-none ${
                  index < lit ? 'text-white' : index < lit + 3 ? 'text-white/45' : 'text-white/20'
                }`}
              >
                {word}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  )
}
