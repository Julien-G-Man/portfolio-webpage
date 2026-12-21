'use client'

import { useEffect, useRef, useState } from 'react'

const statement =
  "Two years turning curiosity into working AI: agents that use tools, retrieval that cites its sources, and the backends that keep them running. From Congo to Kumasi, studying Computer Science at KNUST as a Mastercard Foundation Scholar, and building for problems people actually face."

const words = statement.split(' ')

/**
 * The statement scrolls normally; its words light up one by one as it moves
 * up the screen, starting when it enters near the bottom and finishing by the
 * time its last line reaches the middle.
 */
export function About() {
  const textRef = useRef<HTMLParagraphElement>(null)
  const [lit, setLit] = useState(0)

  useEffect(() => {
    const text = textRef.current
    if (!text) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLit(words.length)
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const rect = text.getBoundingClientRect()
      const start = window.innerHeight * 0.85
      const distance = rect.height + window.innerHeight * 0.35
      const progress = Math.min(Math.max((start - rect.top) / distance, 0), 1)
      setLit(Math.round(progress * words.length))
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
    <section id="about" data-nav-dark className="relative bg-[#1a1a1a] pb-40 pt-28 lg:pb-64 lg:pt-40">
      {/* Blends into the light section below, inside the bottom padding */}
      <div data-nav-light className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background lg:h-64" />
      <div>
        <div className="mx-auto w-full max-w-6xl px-6 lg:px-12">
          <p className="sr-only">{statement}</p>
          <p
            ref={textRef}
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
