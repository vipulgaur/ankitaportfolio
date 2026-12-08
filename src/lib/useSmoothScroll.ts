// One Lenis instance for the whole site, driven by GSAP's ticker so Lenis and
// ScrollTrigger advance on the same frame. Call once at the app root.
import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let instance: Lenis | null = null

export function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // a long, heavy glide: every wheel notch keeps travelling and settles softly,
    // like a camera on a dolly rather than a page jumping
    const lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.85, touchMultiplier: 1.15 })
    instance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      instance = null
    }
  }, [])
}

/** The site's Lenis instance, when smooth scrolling runs (not under reduced motion). */
export const getLenis = () => instance

/** Jump the scroll position this frame (the scenes' own damping still glides). */
export function setScrollNow(y: number) {
  if (instance) instance.scrollTo(y, { immediate: true, force: true })
  else window.scrollTo(0, y)
}

export function layoutTop(el: HTMLElement): number {
  // a sticky element reports where it is stuck, not where it sits in the flow:
  // measure from what comes before it instead
  if (getComputedStyle(el).position === 'sticky') {
    const prev = el.previousElementSibling as HTMLElement | null
    if (prev) return layoutTop(prev) + prev.offsetHeight
    if (el.parentElement) return layoutTop(el.parentElement)
  }
  let top = 0
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop
  return top
}

/** Scroll to an element or y position through Lenis when it runs, natively otherwise. */
export function smoothScrollTo(target: HTMLElement | number, duration = 1.6) {
  // Use the element's layout position, not its on-screen box: a section may be
  // mid-transform (the desktop sinking behind the project ring), which would
  // otherwise move the destination.
  const top = typeof target === 'number' ? target : layoutTop(target)
  if (instance) {
    instance.scrollTo(top, { duration })
    return
  }
  window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

