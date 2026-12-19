// The site as a film: a Play button at the top right, and a slim
// timeline along the bottom edge with a playhead that follows the scroll.
// Chapter marks on the timeline jump to a chapter; dragging the line scrubs
// the page like a video.
import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'motion/react'
import { smoothScrollTo, setScrollNow } from '../lib/useSmoothScroll'
import { useExperience } from './ExperienceProvider'
import { chapterMarks, playFilm, stopFilm, useFilm } from './film'
import { WORK } from '../sections/Work/projects'

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function PlayFilmButton({ compact }: { compact: boolean }) {
  const { playing, waiting } = useFilm()
  const { phase } = useExperience()
  const phaseRef = useRef(phase)
  useEffect(() => {
    phaseRef.current = phase
  }, [phase])
  if (reduceMotion()) return null
  const toggle = () => {
    if (playing) return stopFilm()
    playFilm({ projects: WORK.length, storyDone: () => phaseRef.current === 'hero-ready' || phaseRef.current === 'portfolio' })
  }
  const label = playing ? 'Pause the film' : 'Play the site like a film'
  return (
    <motion.button
      type="button"
      data-film-controls
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
      title={waiting ? 'Waiting for her film to finish…' : label}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
      className={`grid place-items-center rounded-full bg-cream/95 text-aqua-deep shadow-[0_6px_18px_rgba(13,107,104,0.16)] ring-1 ring-aqua-deep/10 transition-[width,height,background-color] duration-300 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua-deep ${compact ? 'h-7 w-7' : 'h-[38px] w-[38px]'} ${playing ? '!bg-aqua-deep !text-cream' : ''}`}
    >
      <svg viewBox="0 0 24 24" width={compact ? 13 : 16} height={compact ? 13 : 16} aria-hidden fill="currentColor">
        {playing ? (
          <>
            <rect x="6" y="5" width="4" height="14" rx="1.2" />
            <rect x="14" y="5" width="4" height="14" rx="1.2" />
          </>
        ) : (
          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
        )}
      </svg>
    </motion.button>
  )
}

type Mark = { label: string; at: number; y: number }

export function FilmTimeline() {
  const { playing } = useFilm()
  const fill = useRef<HTMLSpanElement>(null)
  const head = useRef<HTMLSpanElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [marks, setMarks] = useState<Mark[]>([])
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  // chapter positions follow the layout (fonts, resize, the ring loading in)
  useEffect(() => {
    const measure = () => {
      const m = chapterMarks()
      setMarks([
        { label: 'Hello', at: 0, y: 0 },
        { label: 'Desktop', at: m.desktop / m.max, y: m.desktop },
        { label: 'Work', at: m.workTop / m.max, y: m.workTop },
        { label: 'Bag', at: m.bagTop / m.max, y: m.bagTop },
      ])
    }
    measure()
    ScrollTrigger.addEventListener('refresh', measure)
    window.addEventListener('resize', measure)
    const late = window.setTimeout(measure, 1500)
    return () => {
      ScrollTrigger.removeEventListener('refresh', measure)
      window.removeEventListener('resize', measure)
      window.clearTimeout(late)
    }
  }, [])

  // the playhead rides the scroll on GSAP's ticker: no React renders per frame
  const marksRef = useRef(marks)
  useEffect(() => {
    marksRef.current = marks
  }, [marks])
  useEffect(() => {
    let last = -1
    const tick = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.round(Math.min(1, Math.max(0, window.scrollY / max)) * 2000) / 2000
      if (p === last) return
      last = p
      if (fill.current) fill.current.style.transform = `scaleX(${p})`
      if (head.current) head.current.style.left = `${p * 100}%`
      const ms = marksRef.current
      let a = 0
      for (let i = 0; i < ms.length; i++) if (p >= ms[i].at - 0.002) a = i
      if (a !== activeRef.current) {
        activeRef.current = a
        setActive(a)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  // drag the line to scrub the page like a video
  const scrubTo = useCallback((clientX: number, smooth: boolean) => {
    const r = track.current?.getBoundingClientRect()
    if (!r) return
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    const y = p * Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    if (smooth) smoothScrollTo(y, 1.6)
    else setScrollNow(y)
  }, [])
  const onPointerDown = (e: React.PointerEvent) => {
    stopFilm()
    e.currentTarget.setPointerCapture(e.pointerId)
    scrubTo(e.clientX, true)
    const move = (ev: PointerEvent) => scrubTo(ev.clientX, false)
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div data-film-controls data-steps-aside className="group pointer-events-none fixed inset-x-0 bottom-0 z-[65] transition-opacity duration-300">
      {/* chapter labels: shown on hover, and while the film plays */}
      <ol
        aria-label="Chapters"
        // right-hand corner, clear of the hero's controls and the ring's title;
        // not clickable while invisible, so they never block what is under them
        className={`absolute bottom-4 right-[4vw] flex gap-1 transition-opacity duration-300 max-md:hidden ${playing ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100'}`}
      >
        {marks.map((m, i) => (
          <li key={m.label}>
            <button
              type="button"
              onClick={() => {
                stopFilm()
                // Work and Bag go straight there instead of locking into the desktop
                const passes = m.label === 'Work' || m.label === 'Bag'
                window.dispatchEvent(new CustomEvent<number | null>('desktop:pass', { detail: passes ? m.y : null }))
                smoothScrollTo(m.y, 2.2)
              }}
              aria-current={i === active ? 'step' : undefined}
              className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] shadow-[0_4px_12px_rgba(13,107,104,0.12)] transition-colors focus-visible:outline-2 focus-visible:outline-aqua-deep ${i === active ? 'bg-aqua-deep text-cream' : 'bg-cream/95 text-ink/70 hover:text-ink'}`}
            >
              {String(i + 1).padStart(2, '0')} {m.label}
            </button>
          </li>
        ))}
      </ol>
      {/* the line itself, with a tall invisible hit area */}
      <div ref={track} aria-hidden onPointerDown={onPointerDown} className="pointer-events-auto relative h-3 cursor-pointer touch-none">
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-ink/10 transition-[height] duration-200 group-hover:h-[5px]">
          <span ref={fill} className="absolute inset-0 origin-left bg-aqua-deep" style={{ transform: 'scaleX(0)' }} />
          {marks.slice(1).map((m) => (
            <span key={m.label} className="absolute top-0 h-full w-[2px] -translate-x-1/2 bg-lemon" style={{ left: `${m.at * 100}%` }} />
          ))}
          <span
            ref={head}
            className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua-deep opacity-0 ring-2 ring-cream transition-opacity group-hover:opacity-100"
            style={{ left: 0 }}
          />
        </div>
      </div>
    </div>
  )
}
