// Selected Work on the project ring (the Hero-Project-Display), as her thumbnails.
// Loaded lazily after the hero story. Scrolling turns the ring; clicking a card
// opens that project's note over it, so closing the note is back at the ring; the two
// shows open on Spotify, in a tab of their own.
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { HeroProjectDisplay, type HeroProject } from '../../components/HeroProjectDisplay'
import { heroStore } from '../../components/HeroProjectDisplay/store'
import { usePageHeld } from '../../lib/pageLock'
import { journey } from '../Projects/journey'
import { SCROLL_LENGTH, WORK } from './projects'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const PROJECTS: HeroProject[] = WORK.map(({ note, ...card }) => ({ ...card, onOpen: note && (() => journey.openNote(note)) }))

/** Heading and progress line over the ring. */
function RingOverlay() {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)

  // the heading arrives once, when the ring comes into view
  useGSAP(
    () => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      const title = root.current!.querySelector('h2')!
      const hint = root.current!.querySelectorAll('[data-hint]')
      if (reduce) return
      const split = SplitText.create(title, { type: 'words,chars', mask: 'chars' })
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current!.closest('section'), start: 'top 55%', once: true } })
      tl.from(split.chars, { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.03 })
        .from(hint, { opacity: 0, y: 8, duration: 0.6, ease: 'power2.out' }, 0.6)
      return () => split.revert()
    },
    { scope: root },
  )

  // the progress line follows the ring, on GSAP's ticker (no React renders)
  useEffect(() => {
    let last = -1
    const tick = () => {
      const p = Math.round(heroStore.progress * 1000) / 1000
      if (p === last || !bar.current) return
      last = p
      bar.current.style.transform = `scaleX(${p})`
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 z-10 text-ink">
      <div className="absolute left-[4vw] top-[7svh] max-w-[80vw]">
        <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[0.98] tracking-[-0.015em]" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
          Selected Work
        </h2>
        <p data-hint className="mt-2 font-hand text-[1.15rem] leading-tight text-ink/60 md:hidden">
          scroll to turn · tap a card to open it
        </p>
      </div>
      <div className="absolute bottom-[8svh] right-[4vw] flex w-[min(320px,44vw)] flex-col items-end gap-2 max-md:bottom-[24svh] max-md:left-[30vw] max-md:right-[30vw] max-md:w-auto max-md:items-center font-mono text-[11px] tracking-[0.14em] text-ink/60">
        <p data-hint className="mb-1 text-right font-hand leading-tight max-md:hidden text-[clamp(1.1rem,1.5vw,1.4rem)] tracking-normal text-ink/60">
          scroll to turn · tap a card to open it
        </p>
        <span aria-hidden className="relative h-px w-full overflow-hidden bg-ink/15">
          <span ref={bar} className="absolute inset-0 origin-left bg-aqua-deep" style={{ transform: 'scaleX(0)' }} />
        </span>
      </div>
    </div>
  )
}

export default function WorkRing() {
  // the ring holds still behind anything open over it, so the pages turn smoothly
  const held = usePageHeld()
  // As the ring slides up over it, the desktop sinks back into the aqua room: it
  // shrinks a little and rounds its corners.
  useGSAP(() => {
    const desk = document.querySelector<HTMLElement>('[data-desk-stage]')
    const ring = document.getElementById('work')
    if (!desk || !ring || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.timeline({
      scrollTrigger: { trigger: ring, start: 'top bottom', end: 'top top', scrub: true },
      defaults: { ease: 'none' },
    }).fromTo(desk, { scale: 1, borderRadius: 0 }, { scale: 0.9, borderRadius: 28, transformOrigin: '50% 35%' })
    return () => gsap.set(desk, { clearProps: 'transform,borderRadius' })
  })

  return (
    <HeroProjectDisplay id="work" projects={PROJECTS} scrollLength={SCROLL_LENGTH} paused={held}>
      <RingOverlay />
    </HeroProjectDisplay>
  )
}
