// "Play the site like a film": a director that scrolls the page through every
// chapter on its own, shot by shot, with holds where there is something to see.
//
// The shot list is built from the live layout each time Play is pressed, from
// wherever the visitor is, so it never fights the page. A GSAP timeline moves a
// proxy and the scroll position follows it every frame; each scene keeps its
// own damping (the hero dive's scrub, the ring's inertia), so the motion stays
// soft. Any wheel, touch, key or drag hands control straight back.
import gsap from 'gsap'
import { useSyncExternalStore } from 'react'
import { layoutTop, setScrollNow } from '../lib/useSmoothScroll'

type FilmState = { playing: boolean; waiting: boolean }
let state: FilmState = { playing: false, waiting: false }
const listeners = new Set<() => void>()
const emit = (next: Partial<FilmState>) => {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}

let tl: gsap.core.Timeline | null = null
let waitTimer = 0
let detach: (() => void) | null = null

/** The sections below the project ring, in page order. */
const BELOW = [
  ['numbers', 'Numbers'],
  ['photos', 'Photos'],
  ['ideas', 'Ideas'],
  ['bag', 'Bag'],
  ['contact', 'Contact'],
  ['shortcuts', 'Shortcuts'],
] as const

/** Where the chapters start, in page px (layout positions, unaffected by transforms). */
export function chapterMarks() {
  const world = document.getElementById('world')
  const work = document.getElementById('work')
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const desktop = world ? layoutTop(world) : max
  const workTop = work ? layoutTop(work) : max
  const workEnd = work ? Math.min(max, workTop + work.offsetHeight - window.innerHeight) : max
  const below = BELOW.flatMap(([id, label]) => {
    const el = document.getElementById(id)
    if (!el) return []
    const top = Math.min(max, layoutTop(el))
    return [{ id, label, top, end: Math.min(max, Math.max(top, top + el.offsetHeight - window.innerHeight)) }]
  })
  return { max, hero: 0, desktop, workTop, workEnd, below }
}

type Shot = { to: number; dur: number; ease: string; hold: number }

function shotList(projects: number): Shot[] {
  const m = chapterMarks()
  const shots: Shot[] = [
    // the dive: through her laptop screen into the desktop
    { to: m.desktop, dur: 6.5, ease: 'power1.inOut', hold: 2.6 },
    // the ring slides up over the desktop and assembles
    { to: m.workTop, dur: 3.6, ease: 'power2.inOut', hold: 1.4 },
  ]
  // then the ring turns, one project at a time, resting on each
  for (let k = 1; k <= projects; k++) {
    const to = m.workTop + (m.workEnd - m.workTop) * (k / projects)
    shots.push({ to, dur: 1.5, ease: 'power2.inOut', hold: k === projects ? 0.6 : 1.7 })
  }
  // then down through the rest, panning the sections taller than the screen
  for (const c of m.below) {
    shots.push({ to: c.top, dur: 2.8, ease: 'power2.inOut', hold: c.id === 'bag' ? 2.4 : 1.4 })
    // (the photos slide past one after the other: they are given longer)
    if (c.end - c.top > window.innerHeight * 0.12) shots.push({ to: c.end, dur: Math.min(c.id === 'photos' ? 14 : 6, 1.5 + (2.4 * (c.end - c.top)) / window.innerHeight), ease: 'sine.inOut', hold: 0.8 })
  }
  return shots
}

function onUserInput(e: Event) {
  // our own controls handle themselves
  if (e.target instanceof Element && e.target.closest('[data-film-controls]')) return
  if (e instanceof KeyboardEvent && !['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Escape'].includes(e.key)) return
  stopFilm()
}

function listenForTakeover() {
  const opts = { capture: true, passive: true } as const
  const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
  events.forEach((t) => window.addEventListener(t, onUserInput, opts))
  return () => events.forEach((t) => window.removeEventListener(t, onUserInput, opts))
}

export function stopFilm() {
  window.clearInterval(waitTimer)
  waitTimer = 0
  tl?.kill()
  tl = null
  detach?.()
  detach = null
  if (state.playing || state.waiting) emit({ playing: false, waiting: false })
}

/**
 * Start the film from the current position.
 * `storyDone` says whether the hero's own film has finished: the director waits
 * for it rather than cutting it short.
 */
export function playFilm({ projects, storyDone }: { projects: number; storyDone: () => boolean }) {
  stopFilm()
  const m = chapterMarks()
  // at the very end: start again from the top
  if (window.scrollY >= m.max - 4) setScrollNow(0)
  detach = listenForTakeover()

  const roll = () => {
    const proxy = { y: window.scrollY }
    const shots = shotList(projects).filter((s) => s.to > proxy.y + 4)
    if (!shots.length) return stopFilm()
    tl = gsap.timeline({
      onUpdate: () => setScrollNow(proxy.y),
      onComplete: stopFilm,
    })
    // a short breath before the first move, like a held frame
    tl.to({}, { duration: 0.6 })
    for (const s of shots) {
      // a shot that starts mid-way is shortened to the distance left
      tl.to(proxy, { y: s.to, duration: s.dur, ease: s.ease })
      if (s.hold) tl.to({}, { duration: s.hold })
    }
    emit({ playing: true, waiting: false })
  }

  if (storyDone()) roll()
  else {
    // let her film finish first: the overlays tell its story
    emit({ playing: true, waiting: true })
    waitTimer = window.setInterval(() => {
      if (!storyDone()) return
      window.clearInterval(waitTimer)
      waitTimer = 0
      roll()
    }, 200)
  }
}

export function useFilm() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}
