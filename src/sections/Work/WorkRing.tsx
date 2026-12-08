// Chapter 05: selected work on the project ring (the Hero-Project-Display).
// Loaded lazily after the hero story. Scrolling turns the ring; clicking a card
// opens that project's window on Ankita Desktop.
import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { useGSAP } from '@gsap/react'
import { HeroProjectDisplay, type HeroProject } from '../../components/HeroProjectDisplay'
import { heroStore, useActiveProject } from '../../components/HeroProjectDisplay/store'
import { openDesktopApp } from '../Desktop/desktopApps'
import { smoothScrollTo } from '../../lib/useSmoothScroll'
import { SCROLL_LENGTH, WORK } from './projects'
import { buildCovers } from './covers'

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP)

function openProject(app: string) {
  openDesktopApp(app)
  const world = document.getElementById('world')
  if (world) smoothScrollTo(world, 2.4)
}

/** Heading, counter and progress line over the ring. */
function RingOverlay({ count }: { count: number }) {
  const root = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const active = useActiveProject()

  // the heading arrives once, when the ring comes into view
  useGSAP(
    () => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
      const title = root.current!.querySelector('h2')!
      const kicker = root.current!.querySelector('[data-kicker]')!
      const hint = root.current!.querySelectorAll('[data-hint]')
      if (reduce) return
      const split = SplitText.create(title, { type: 'words,chars', mask: 'chars' })
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current!.closest('section'), start: 'top 55%', once: true } })
      tl.from(kicker, { opacity: 0, duration: 0.9, scrambleText: { text: kicker.textContent ?? '', chars: '01#%&·', speed: 0.6 } })
        .from(split.chars, { yPercent: 115, duration: 1, ease: 'expo.out', stagger: 0.03 }, 0.1)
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
        <p data-kicker className="font-mono text-[11px] uppercase tracking-[0.2em] text-aqua-deep">
          05 · Selected work
        </p>
        <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,4rem)] leading-[0.95] tracking-[-0.02em]" style={{ fontVariationSettings: "'SOFT' 80, 'opsz' 144" }}>
          The work, up close.
        </h2>
        <p data-hint className="mt-2 font-hand text-[1.15rem] leading-tight text-ink/60 md:hidden">
          scroll to turn · tap a card to open it
        </p>
      </div>
      <div className="absolute bottom-[8svh] right-[4vw] flex w-[min(320px,44vw)] flex-col items-end gap-2 max-md:bottom-[27svh] max-md:left-[30vw] max-md:right-[30vw] max-md:w-auto max-md:items-center font-mono text-[11px] tracking-[0.14em] text-ink/60">
        <p data-hint className="mb-1 text-right font-hand leading-tight max-md:hidden text-[clamp(1.1rem,1.5vw,1.4rem)] tracking-normal text-ink/60">
          scroll to turn · tap a card to open it
        </p>
        <span aria-hidden>
          <span className="text-ink">{String(active + 1).padStart(2, '0')}</span> / {String(count).padStart(2, '0')}
        </span>
        <span aria-hidden className="relative h-px w-full overflow-hidden bg-ink/15">
          <span ref={bar} className="absolute inset-0 origin-left bg-aqua-deep" style={{ transform: 'scaleX(0)' }} />
        </span>
      </div>
    </div>
  )
}

export default function WorkRing() {
  const [covers, setCovers] = useState<string[] | null>(null)
  useEffect(() => {
    let live = true
    buildCovers(WORK).then((c) => live && setCovers(c))
    return () => {
      live = false
    }
  }, [])

  const projects = useMemo<HeroProject[] | null>(
    () =>
      covers &&
      WORK.map((w, i) => ({
        title: w.title,
        subtitle: w.subtitle,
        image: covers[i],
        accent: w.accent,
        onOpen: () => openProject(w.app),
      })),
    [covers],
  )

  // As the ring slides up over it, the (sticky, still) desktop sinks back into
  // the aqua room: it shrinks a little, rounds its corners and mists over.
  useGSAP(
    () => {
      const world = document.getElementById('world')
      const ring = document.getElementById('work')
      const shade = world?.querySelector<HTMLElement>('[data-recede-shade]')
      if (!world || !ring || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ring, start: 'top bottom', end: 'top top', scrub: true },
        defaults: { ease: 'none' },
      })
      tl.fromTo(world, { scale: 1, borderRadius: 0 }, { scale: 0.9, borderRadius: 28, transformOrigin: '50% 35%' })
      if (shade) tl.fromTo(shade, { opacity: 0 }, { opacity: 0.6 }, 0)
      return () => gsap.set(world, { clearProps: 'transform,borderRadius' })
    },
    { dependencies: [projects] },
  )

  if (!projects) return <div id="work" aria-hidden style={{ height: `calc(100svh + ${SCROLL_LENGTH}svh)`, background: '#d6efeb' }} />

  return (
    <HeroProjectDisplay id="work" projects={projects} scrollLength={SCROLL_LENGTH}>
      <RingOverlay count={projects.length} />
    </HeroProjectDisplay>
  )
}
