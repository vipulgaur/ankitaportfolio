// Getting around the page without travelling through everything in between.
import { layoutTop, setScrollNow } from './useSmoothScroll'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** A short dip to cream that hides a change of scene. */
export async function cutTo(change: () => void) {
  const veil = document.createElement('div')
  veil.style.cssText = 'position:fixed;inset:0;z-index:3000;background:#fbf7ea;pointer-events:none'
  document.body.append(veil)
  try {
    if (!still()) await veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' }).finished
    change()
    if (still()) return
    await wait(140)
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 360, fill: 'forwards' }).finished
  } finally {
    veil.remove()
  }
}

/** Puts a section at the top of the screen, and keeps it there while late
 *  pieces of the page above it (the project ring) take up their room. */
export function jumpTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const align = () => setScrollNow(layoutTop(el))
  align()
  const watch = new ResizeObserver(align)
  watch.observe(document.body)
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  const stop = () => {
    watch.disconnect()
    events.forEach((t) => window.removeEventListener(t, stop, true))
  }
  events.forEach((t) => window.addEventListener(t, stop, { capture: true, passive: true }))
  setTimeout(stop, 2000)
}

/** Go to a section from anywhere: leaves the desktop first if it is open. */
export const goToSection = (id: string) => window.dispatchEvent(new CustomEvent('desktop:leave', { detail: id }))
