'use client'

import { ArrowRight, Download } from 'lucide-react'
import { useEffect, useRef } from 'react'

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

export function Hero() {
  const { sectionRef, imageRef } = useScrollZoom()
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
      {/* Background image as an absolutely-positioned <img> to avoid tiling */}
      <img
        ref={imageRef}
        src="/hero.jpg"
        alt="Portrait of Julien Glory Manana"
        className="absolute inset-0 h-full w-full object-cover object-[20%_top] lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[72%] lg:object-[52%_35%] origin-[60%_30%] will-change-transform"
        style={{ pointerEvents: 'none' }}
      />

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
                I build AI <span className="text-accent">agents</span> that show their work.
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
                AI/ML engineer building retrieval-grounded agents, knowledge systems, and the backends behind them.
              </p>
            </div>

            {/* Key Details */}
            <div className="flex flex-col sm:flex-row gap-6 text-sm">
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
                  <p className="font-medium text-white">Building & Learning</p>
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
              <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3">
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
