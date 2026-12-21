'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** Opacity of an item far from the middle of the screen. */
const MIN_OPACITY = 0.25
/** Scale of an item far from the middle of the screen. */
const MIN_SCALE = 0.92

/**
 * Tracks which item is closest to the middle of the screen, and fades and
 * shrinks the others in proportion to their distance from it, so the item in
 * focus zooms in and the rest fade out as the page scrolls.
 *
 * Styles are written straight onto the elements every frame rather than
 * through React state, so scrolling does not re-render the list.
 */
export function useScrollFocus() {
  const items = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let frame = 0
    const update = () => {
      frame = 0
      const viewport = window.innerHeight
      const middle = viewport / 2
      let closest = 0
      let closestDistance = Infinity

      items.current.forEach((el, index) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const distance = Math.abs(rect.top + rect.height / 2 - middle)
        if (distance < closestDistance) {
          closestDistance = distance
          closest = index
        }
        if (animate) {
          // Fully in focus within a band around the middle, fading out over the next half screen.
          const focus = Math.min(Math.max(1 - (distance - viewport * 0.08) / (viewport * 0.5), 0), 1)
          el.style.opacity = String(MIN_OPACITY + (1 - MIN_OPACITY) * focus)
          el.style.transform = `scale(${MIN_SCALE + (1 - MIN_SCALE) * focus})`
        }
      })
      setActive(closest)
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

  /** Ref callback for the item at `index`. */
  const register = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      items.current[index] = el
    },
    []
  )

  /** Scrolls the item at `index` to the middle of the screen. */
  const scrollTo = useCallback((index: number) => {
    items.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  return { active, register, scrollTo }
}
