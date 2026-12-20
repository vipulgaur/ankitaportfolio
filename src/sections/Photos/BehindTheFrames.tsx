// Behind the Frames: Ankita's camera roll as loose prints, tilted and overlapping,
// three or four in sight at a time. The stage stays put while the page scrolls and the
// prints travel sideways through it; they can be dragged along too. No captions: the
// descriptions are for screen readers. With reduced motion it is a plain, wrapped pile.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PHOTOS, PHOTOS_TITLE } from '../../content/site'
import { Doodle } from '../../components/doodles/Doodle'
import type { DoodleName } from '../../components/doodles/shapes'
import { layoutTop, setScrollNow, smoothScrollTo } from '../../lib/useSmoothScroll'
import { SectionHead } from '../Section'
import './Photos.css'

const PhotoViewer = lazy(() => import('./PhotoViewer'))

/** How the prints were thrown down: size, tilt, height (0 top, 1 bottom) and how
 *  close to the visitor. The same every time, and no two neighbours alike. */
const SIZE = [1.04, 0.84, 0.98, 1.1, 0.86, 1, 0.92]
const TILT = [-5, 6.5, -2.5, 4, -8, 3, -4, 7.5]
const DROP = [0.15, 1, 0.4, 0, 0.85, 0.2, 1, 0.55, 0]
const DEPTH = [0.5, 1, 0.2, 0.75, 1.1]
/** Share of each print left showing beside the next one. */
const OVERLAP = 0.84

const PRINTS = (() => {
  let centre = 0
  return PHOTOS.map((photo, i) => {
    const size = SIZE[i % SIZE.length]!
    centre += i ? ((SIZE[(i - 1) % SIZE.length]! + size) / 2) * OVERLAP : size / 2
    return { photo, size, centre, tilt: TILT[i % TILT.length]!, drop: DROP[i % DROP.length]!, depth: DEPTH[i % DEPTH.length]! }
  })
})()
/** Length of the whole row, in prints. */
const SPAN = PRINTS.at(-1)!.centre + PRINTS.at(-1)!.size / 2

/** Small drawings on the table between the prints, where a print leaves room. */
const DOODLES: { name: DoodleName; after: number }[] = [
  { name: 'camera', after: 0 }, { name: 'star', after: 2 }, { name: 'heart', after: 4 }, { name: 'flower', after: 7 }, { name: 'squiggle', after: 9 },
  { name: 'mic', after: 11 }, { name: 'burst', after: 13 }, { name: 'heart', after: 16 }, { name: 'star', after: 18 },
]

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function BehindTheFrames() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLUListElement>(null)
  const prints = useRef<(HTMLButtonElement | null)[]>([])
  const [near, setNear] = useState(false)
  const [at, setAt] = useState<number | null>(null)

  /** Page px to scroll for the whole row, and how far the row travels meanwhile. */
  const run = useCallback(() => {
    const el = section.current!
    const from = layoutTop(el)
    return { from, length: Math.max(0, el.offsetHeight - stage.current!.offsetHeight), travel: Math.max(0, track.current!.offsetWidth - stage.current!.clientWidth) }
  }, [])

  // fetch the pictures a screen early; deal the first ones in as the section arrives
  useEffect(() => {
    const el = section.current!
    const nearby = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), { rootMargin: '100% 0px' })
    const arrive = new IntersectionObserver(([e]) => e!.isIntersecting && el.setAttribute('data-in', ''), { rootMargin: '0px 0px -35% 0px' })
    nearby.observe(el)
    arrive.observe(el)
    return () => {
      nearby.disconnect()
      arrive.disconnect()
    }
  }, [])

  // the row follows the page; each print lags or leads a little with its depth, and
  // sways with the speed
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = section.current!
    const row = track.current!
    let width = 1
    let travel = 0
    let centres: number[] = []
    const measure = () => {
      width = stage.current!.clientWidth || 1
      travel = run().travel
      centres = prints.current.map((p) => {
        const li = p!.parentElement!
        return li.offsetLeft + li.offsetWidth / 2
      })
      last = NaN
    }
    let last = NaN
    let sway = 0
    const tick = () => {
      const box = el.getBoundingClientRect()
      const length = box.height - stage.current!.offsetHeight
      const x = length > 0 ? -clamp(-box.top / length, 0, 1) * travel : 0
      const moved = Number.isNaN(last) ? 0 : x - last
      if (x === last && Math.abs(sway) < 0.02) return
      sway += (clamp(moved * 0.22, -7, 7) - sway) * 0.14
      last = x
      row.style.transform = `translate3d(${x}px, 0, 0)`
      PRINTS.forEach((p, i) => {
        const place = (centres[i]! + x) / width - 0.5
        if (Math.abs(place) > 1.1) return
        prints.current[i]!.style.transform = `translate3d(${(place * p.depth * width * 0.05).toFixed(2)}px, 0, 0) rotate(${(sway * p.depth).toFixed(3)}deg)`
      })
    }
    measure()
    const resized = new ResizeObserver(measure)
    resized.observe(stage.current!)
    const seen = new IntersectionObserver(([e]) => {
      gsap.ticker.remove(tick)
      if (e!.isIntersecting) gsap.ticker.add(tick)
    })
    seen.observe(el)
    return () => {
      resized.disconnect()
      seen.disconnect()
      gsap.ticker.remove(tick)
    }
  }, [run])

  // dragging the prints, or swiping sideways on a trackpad, moves the page
  const drag = useRef<{ x: number; y: number; from: number; moved: boolean; last: number; at: number; speed: number } | null>(null)
  const dragged = useRef(false)
  const slideTo = (y: number, glide = 0) => {
    const { from, length } = run()
    const to = clamp(y, from, from + length)
    if (glide) smoothScrollTo(to, glide)
    else setScrollNow(to)
  }
  const pace = () => {
    const { length, travel } = run()
    return travel ? length / travel : 0
  }
  const onPointerDown = (e: React.PointerEvent) => {
    dragged.current = false
    if (e.button !== 0 || !pace()) return
    drag.current = { x: e.clientX, y: e.clientY, from: window.scrollY, moved: false, last: e.clientX, at: e.timeStamp, speed: 0 }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - d.y)) return
      d.moved = true
      dragged.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      stage.current!.dataset.dragging = ''
    }
    const dt = Math.max(1, e.timeStamp - d.at)
    d.speed = d.speed * 0.6 + ((e.clientX - d.last) / dt) * 0.4
    d.last = e.clientX
    d.at = e.timeStamp
    slideTo(d.from - dx * pace())
  }
  const onPointerEnd = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    delete stage.current!.dataset.dragging
    if (d?.moved && e.timeStamp - d.at < 80 && Math.abs(d.speed) > 0.2) slideTo(window.scrollY - d.speed * 320 * pace(), 0.9)
  }
  useEffect(() => {
    const el = stage.current!
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      const { from, length, travel } = run()
      if (!length || window.scrollY < from || window.scrollY > from + length) return
      e.preventDefault()
      e.stopPropagation()
      setScrollNow(clamp(window.scrollY + (e.deltaX * length) / travel, from, from + length))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [run])

  /** Brings a print to the middle: for the keyboard, and after the viewer closes. */
  const bringIn = (i: number) => {
    const { from, length, travel } = run()
    if (!length || !travel) return prints.current[i]?.scrollIntoView({ block: 'nearest' })
    const li = prints.current[i]!.parentElement!
    const x = clamp(li.offsetLeft + li.offsetWidth / 2 - stage.current!.clientWidth / 2, 0, travel)
    smoothScrollTo(from + (x / travel) * length, 0.8)
  }

  return (
    <section ref={section} id="photos" tabIndex={-1} aria-labelledby="photos-title" className="frames" style={{ '--span': SPAN } as React.CSSProperties}>
      <div
        ref={stage}
        className="frames-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        // letting go of a drag over a print must not open it
        onClickCapture={(e) => {
          if (!dragged.current) return
          dragged.current = false
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <div className="frames-head">
          <SectionHead title={PHOTOS_TITLE} titleId="photos-title" />
          <p aria-hidden>scroll or drag <span>→</span></p>
        </div>
        <ul ref={track} className="frames-track">
          {PRINTS.map(({ photo, size, centre, tilt, drop }, i) => (
            <li key={photo.id} style={{ '--i': i, '--k': size, '--c': centre, '--tilt': `${tilt}deg`, '--drop': drop, '--z': 1 + (i % 3) } as React.CSSProperties}>
              <button
                type="button"
                ref={(el) => void (prints.current[i] = el)}
                onClick={() => setAt(i)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && bringIn(i)}
                aria-label={`Open photo ${i + 1} of ${PHOTOS.length}: ${photo.alt}`}
              >
                <img
                  src={`/media/camera-roll/${photo.id}-thumb.webp`}
                  srcSet={`/media/camera-roll/${photo.id}-thumb.webp 520w, /media/camera-roll/${photo.id}.webp 1200w`}
                  sizes="(max-aspect-ratio: 1/1) 76vw, 33vw"
                  alt=""
                  width={520}
                  height={520}
                  loading={near ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                />
              </button>
            </li>
          ))}
          {DOODLES.map(({ name, after }) => (
            <li key={after} aria-hidden className="frames-doodle" style={{ '--c': (PRINTS[after]!.centre + PRINTS[after + 1]!.centre) / 2, '--drop': PRINTS[after]!.drop + PRINTS[after + 1]!.drop > 1 ? 0 : 1 } as React.CSSProperties}>
              <Doodle name={name} />
            </li>
          ))}
        </ul>
      </div>
      {at !== null && (
        <Suspense fallback={null}>
          <PhotoViewer
            at={at}
            onMove={setAt}
            onClose={() => setAt(null)}
            // back to the picture being looked at, not just the one first opened
            onClosed={(i) => {
              bringIn(i)
              prints.current[i]?.focus({ preventScroll: true })
            }}
          />
        </Suspense>
      )}
    </section>
  )
}
