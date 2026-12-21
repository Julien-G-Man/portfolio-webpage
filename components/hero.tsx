'use client'

import { ArrowRight, Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

/** How much the portrait grows by the time the hero has scrolled out of view. */
const HERO_ZOOM = 0.2

/** Zooms the image in as the hero scrolls away. */
function useScrollZoom() {
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const update = () => {
      frame = 0
      const section = sectionRef.current
      const image = imageRef.current
      if (!section || !image) return
      const progress = Math.min(Math.max(-section.getBoundingClientRect().top / section.offsetHeight, 0), 1)
      image.style.transform = `scale(${1 + progress * HERO_ZOOM})`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return { sectionRef, imageRef }
}

const HEADLINE: { text: string; accent?: boolean }[] = [
  { text: 'I build AI ' },
  { text: 'agents', accent: true },
  { text: ' that show their work.' }
]
const HEADLINE_TEXT = HEADLINE.map((part) => part.text).join('')
const SUBLINE = 'AI/ML engineer building retrieval-grounded agents, knowledge systems, and the backends behind them.'

/** Intro timings, in milliseconds. */
const TYPE_START = 700
const HEADLINE_MS_PER_CHAR = 45
const SUBLINE_DELAY = 250
const SUBLINE_MS_PER_CHAR = 14

const HEADLINE_END = TYPE_START + HEADLINE_TEXT.length * HEADLINE_MS_PER_CHAR
const SUBLINE_START = HEADLINE_END + SUBLINE_DELAY
const SUBLINE_END = SUBLINE_START + SUBLINE.length * SUBLINE_MS_PER_CHAR

/**
 * Whether the intro has run in this page load. It plays on the first visit to
 * the home page only, not when coming back to it from another page.
 */
let introPlayed = false

type Intro = { imageIn: boolean; headline: number; subline: number; done: boolean }
const FINISHED: Intro = { imageIn: true, headline: HEADLINE_TEXT.length, subline: SUBLINE.length, done: true }
const START: Intro = { imageIn: false, headline: 0, subline: 0, done: false }

/**
 * First the image slides in from the right, then the headline and the line
 * under it type out, then the rest fades in. Skipped for reduced motion and
 * when the page opens scrolled down.
 */
function useIntro(): Intro {
  const [intro, setIntro] = useState<Intro>(() => (introPlayed ? FINISHED : START))

  useEffect(() => {
    if (introPlayed) return
    introPlayed = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.scrollY > 80) {
      setIntro(FINISHED)
      return
    }

    let frame = 0
    const started = performance.now()
    const tick = (now: number) => {
      const elapsed = now - started
      const headline = Math.min(Math.max(Math.floor((elapsed - TYPE_START) / HEADLINE_MS_PER_CHAR), 0), HEADLINE_TEXT.length)
      const subline = Math.min(Math.max(Math.floor((elapsed - SUBLINE_START) / SUBLINE_MS_PER_CHAR), 0), SUBLINE.length)
      const done = elapsed >= SUBLINE_END
      setIntro((previous) =>
        previous.headline === headline && previous.subline === subline && previous.done === done && previous.imageIn
          ? previous
          : { imageIn: true, headline, subline, done }
      )
      if (!done) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return intro
}

/** Blinking text cursor that takes up no width, so the text never shifts. */
function Caret() {
  return (
    <span aria-hidden="true" className="relative">
      <span className="absolute left-[0.06em] top-[0.08em] h-[0.9em] w-[0.08em] animate-pulse bg-accent" />
    </span>
  )
}

/**
 * Every character is laid out from the start and only made visible as it is
 * "typed", so the text wraps the same way throughout and nothing jumps.
 */
function TypedHeadline({ shown, typing }: { shown: number; typing: boolean }) {
  let offset = 0
  return (
    <>
      {HEADLINE.map((part) => {
        const start = offset
        offset += part.text.length
        return (
          <span key={part.text} className={part.accent ? 'text-accent' : undefined}>
            {Array.from(part.text).map((char, i) => (
              <span key={i} className={start + i < shown ? undefined : 'opacity-0'}>
                {char}
                {typing && start + i === shown - 1 && <Caret />}
              </span>
            ))}
          </span>
        )
      })}
    </>
  )
}

function TypedText({ text, shown, typing }: { text: string; shown: number; typing: boolean }) {
  return (
    <>
      <span>{text.slice(0, shown)}</span>
      {typing && <Caret />}
      <span className="opacity-0">{text.slice(shown)}</span>
    </>
  )
}

export function Hero() {
  const { sectionRef, imageRef } = useScrollZoom()
  const intro = useIntro()
  const typingHeadline = intro.headline > 0 && intro.headline < HEADLINE_TEXT.length
  const typingSubline = intro.headline === HEADLINE_TEXT.length && !intro.done
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    element?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-nav-dark
      className="relative min-h-screen pt-24 overflow-hidden bg-background"
    >
      {/* Slides in from the right on first load; the image inside zooms as the page scrolls */}
      <div
        className={`absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-out motion-reduce:transition-none ${
          intro.imageIn ? 'translate-x-0 opacity-100' : 'translate-x-[12%] opacity-0'
        }`}
      >
        <img
          ref={imageRef}
          src="/hero.jpg"
          alt="Portrait of Julien Glory Manana"
          className="absolute inset-0 h-full w-full object-cover object-[20%_top] lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[72%] lg:object-[52%_35%] origin-[60%_30%] will-change-transform"
          style={{ pointerEvents: 'none' }}
        />
      </div>

      {/* Dark gradient overlay from left to right */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent via-[65%] to-transparent z-10 lg:from-black/96 lg:via-black/78 lg:via-[15%]" />

      {/* Desktop edge fade so the image can start later without looking abrupt */}
      <div className="absolute inset-y-0 left-0 hidden lg:block w-[44%] bg-gradient-to-r from-black via-black/95 via-[72%] to-transparent z-10" />

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col justify-center min-h-[calc(100vh-120px)]">
          {/* Content */}
          <div className="max-w-xl space-y-6 sm:space-y-8 lg:max-w-2xl">
            <div className="space-y-5">
              <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.5rem]">
                <span className="sr-only">{HEADLINE_TEXT}</span>
                <span aria-hidden="true">
                  <TypedHeadline shown={intro.headline} typing={typingHeadline} />
                </span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
                <span className="sr-only">{SUBLINE}</span>
                <span aria-hidden="true">
                  <TypedText text={SUBLINE} shown={intro.subline} typing={typingSubline} />
                </span>
              </p>
            </div>

            {/* Key Details: fade in once the text has typed out */}
            <div
              className={`flex flex-col sm:flex-row gap-6 text-sm transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none ${intro.done ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-1 h-6 bg-accent dark:bg-yellow-300 rounded-full flex-shrink-0 mt-1" />
                <div>
                  <p className="text-muted-foreground">Location</p>
                  <p className="font-medium text-white">Kumasi, Ghana</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1 h-6 bg-accent dark:bg-yellow-300 rounded-full flex-shrink-0 mt-1" />
                <div>
                  <p className="text-muted-foreground">Focus</p>
                  <p className="font-medium text-white">AI/ML and Agents</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-1 h-6 bg-accent dark:bg-yellow-300 rounded-full flex-shrink-0 mt-1" />
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium text-white">Building &amp; Learning</p>
                </div>
              </div>
            </div>

            {/* CTA Buttons: follow the details */}
            <div
              className={`pt-2 sm:pt-4 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3 transition-[opacity,transform] duration-700 ease-out delay-300 motion-reduce:transition-none ${intro.done ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
            >
              <button
                onClick={() => scrollToSection('projects')}
                className="inline-flex w-full sm:w-auto justify-center items-center gap-2 px-6 py-3 bg-accent dark:bg-yellow-300 text-white dark:text-black font-medium rounded-full transition-colors group hero-btn"
              >
                See Projects
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="/Julien-Glory-Manana-Resume-June-2026.pdf"
                download
                className="inline-flex w-full sm:w-auto justify-center items-center gap-2 px-6 py-3 border border-white/30 text-white font-medium rounded-full hover:bg-white/10 transition-colors"
              >
                Download CV
                <Download size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
