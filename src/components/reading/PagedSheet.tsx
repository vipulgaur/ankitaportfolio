// A sheet of paper that never scrolls. It measures what is written on it and picks
// its own shape (see pageFit.ts): an upright card when the words fit on one, an open
// landscape spread when they don't, and pages to turn when the screen is too small
// even for that. Notes and folders are all written on it.
//
// The words are one run of text flowing through CSS columns, so a page is a window
// onto that run. While a page turns, still copies of the sheet cover the real one.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Doodle } from '../doodles/Doodle'
import type { DoodleName } from '../doodles/shapes'
import { PaperTurn } from './PaperTurn'
import { useWheelTurn } from './useWheelTurn'
import { useTapTurn } from './useTapTurn'
import { TapArrows } from './TapArrows'
import { fitSheet, fitWriting, type Fit, type Ruler } from './pageFit'
import './BookFrame.css'
import './PagedSheet.css'

const START: Fit = { shape: 'portrait', type: 17, height: null, views: 1 }
/** The sheet's drawn shadow, kept inside the room it is given. */
const SHADOW = 8
const WIDTHS = { card: 680, sheet: 1180 }

const TurnPage = createContext<(by: 1 | -1) => void>(() => {})
/** For something written on the sheet that turns its pages. */
export const useTurnPage = () => useContext(TurnPage)

type Props = {
  children: ReactNode
  /** Give the sheet a fixed layout of its own, this tall when there is room for it.
   *  Without it the sheet takes its shape from the length of the writing. */
  ideal?: (width: number) => number
  /** Up to five small drawings for the margins. */
  doodles?: DoodleName[]
  /** The round close button on the sheet's corner. */
  corner?: ReactNode
  /** Sits in the top margin: the way back. */
  top?: ReactNode
  /** A click beside the sheet. */
  onOutside?: () => void
}

export function PagedSheet({ children, ideal, doodles = [], corner, top, onOutside }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const flow = useRef<HTMLDivElement>(null)
  const [{ fit, width, height }, setLayout] = useState({ fit: START, width: 0, height: 0 })
  const [place, setPlace] = useState<{ view: number; turn: number | null }>({ view: 0, turn: null })
  const { views, shape } = fit
  // the screen may have grown since: never stand on a page that is gone
  const view = Math.min(place.view, views - 1)
  const turn = place.turn !== null && place.turn < views ? place.turn : null
  const kind = ideal ? 'sheet' : 'text'
  const idealRef = useRef(ideal)
  useEffect(() => {
    idealRef.current = ideal
  })

  /* ---- choosing the shape. The sheet's own size is only ever set here. */
  useLayoutEffect(() => {
    const r = root.current!
    const s = sheet.current!
    const b = box.current!
    const f = flow.current!
    const measure = () => {
      const room = { width: r.clientWidth - SHADOW, height: r.clientHeight - SHADOW }
      if (room.width <= 0 || room.height <= 0) return
      const wear = (as: Fit['shape'], type: number, boxHeight: number | null) => {
        const widest = idealRef.current || as === 'landscape' ? WIDTHS.sheet : WIDTHS.card
        s.dataset.shape = as
        s.style.width = `${Math.floor(Math.min(widest, room.width))}px`
        s.style.setProperty('--type', `${type}px`)
        b.style.height = boxHeight === null ? '' : `${boxHeight}px`
      }
      const frame = () => s.offsetHeight - b.offsetHeight
      const ruler: Ruler = {
        card(type) {
          wear('portrait', type, null)
          return s.offsetHeight
        },
        columns(as, type, tall) {
          wear(as, type, 100)
          b.style.height = `${tall - frame()}px`
          const gap = parseFloat(getComputedStyle(f).columnGap) || 0
          const across = as === 'landscape' && !idealRef.current ? 2 : 1
          return Math.max(1, Math.round((f.scrollWidth + gap) / ((f.clientWidth + gap) / across)))
        },
        frame(as) {
          wear(as, START.type, 100)
          return frame()
        },
      }
      const next = idealRef.current ? fitSheet(room, ruler, idealRef.current(room.width)) : fitWriting(room, ruler)
      wear(next.shape, next.type, next.height)
      const size = { fit: next, width: s.offsetWidth, height: s.offsetHeight }
      setLayout((was) => (JSON.stringify(was) === JSON.stringify(size) ? was : size))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(r)
    // the words take a different width once the real fonts are in
    let live = true
    document.fonts?.ready.then(() => live && measure())
    return () => {
      live = false
      observer.disconnect()
    }
  }, [])

  /* ---- turning */
  const go = useCallback(
    (to: number) => {
      if (turn !== null || to < 0 || to >= views || to === view) return
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      setPlace(still ? { view: to, turn: null } : { view, turn: to })
    },
    [turn, view, views],
  )
  const step = useCallback((by: 1 | -1) => go(view + by), [go, view])
  const onWheel = useWheelTurn(step, turn !== null || views === 1)
  // a tap on the right of the sheet turns on, on the left back
  const can = { back: turn === null && view > 0, next: turn === null && view < views - 1 }
  const tap = useTapTurn(step, can)

  // arrow keys work wherever the focus is in the dialog the sheet belongs to
  useEffect(() => {
    const host = root.current?.closest<HTMLElement>('[role=dialog]') ?? root.current
    if (!host || views === 1) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const to = { ArrowRight: view + 1, ArrowDown: view + 1, PageDown: view + 1, ArrowLeft: view - 1, ArrowUp: view - 1, PageUp: view - 1, Home: 0, End: views - 1 }[e.key]
      if (to === undefined) return
      e.preventDefault()
      go(to)
    }
    host.addEventListener('keydown', onKey)
    return () => host.removeEventListener('keydown', onKey)
  }, [go, view, views])

  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = e.touches.length === 1 ? { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY } : null
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const from = touch.current
    touch.current = null
    const end = e.changedTouches[0]
    if (!from || !end) return
    const dx = end.clientX - from.x
    const dy = end.clientY - from.y
    // sideways like a page, or upwards like a scroll: both read on
    const far = Math.abs(dx) > Math.abs(dy) ? dx : dy
    if (Math.abs(far) > 44) step(far < 0 ? 1 : -1)
  }

  /** Tabbing to a link on another page turns to that page. */
  const onFocus = (e: React.FocusEvent) => {
    const f = flow.current!
    if (views === 1 || !f.clientWidth) return
    const at = f.getBoundingClientRect()
    const page = at.width * (1 + (parseFloat(getComputedStyle(f).columnGap) || 0) / f.clientWidth)
    const on = Math.floor((e.target.getBoundingClientRect().left - at.left + 2) / page)
    if (on !== view && on >= 0 && on < views) setPlace({ view: on, turn: null })
  }

  const shift = (n: number) => ({ transform: n ? `translateX(calc(${-n} * (100% + var(--gap))))` : undefined })
  const margins = (
    <div className="paged-paper" aria-hidden>
      {doodles.map((name, i) => <Doodle key={i} name={name} className="paged-doodle" />)}
    </div>
  )
  const spine = shape === 'landscape' && (kind === 'text' || views > 1)
  const attrs = { 'data-kind': kind, 'data-back': top ? '' : undefined, 'data-spine': spine ? '' : undefined }

  /** A still picture of the sheet open at page `n`: all of it, or one half. */
  const copy = (n: number, half?: 'left' | 'right') => (
    <div className={`paged-window ${half ? `paged-window-${half}` : ''}`}>
      <div className="paged-sheet paged-copy" {...attrs} data-shape={shape} style={{ width, height, left: half === 'right' ? -width / 2 : 0, '--type': `${fit.type}px` } as React.CSSProperties}>
        {margins}
        {top}
        <div className="paged-view"><div className="paged-box" style={{ height: fit.height ?? undefined }}><div className="paged-flow" style={shift(n)}>{children}</div></div></div>
      </div>
    </div>
  )
  const low = turn === null ? view : Math.min(view, turn)
  const high = turn === null ? view : Math.max(view, turn)

  return (
    <TurnPage.Provider value={step}>
      <div
        ref={root}
        className="paged"
        data-lenis-prevent
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={(e) => e.target === e.currentTarget && onOutside?.()}
      >
        <div ref={sheet} className="paged-sheet" data-testid="paged-sheet" {...attrs} {...tap}>
          {corner}
          <span className="paged-tape" aria-hidden />
          {margins}
          {top}
          <div className="paged-view">
            <div ref={box} className="paged-box">
              <div ref={flow} className="paged-flow" style={shift(view)} onFocus={onFocus}>{children}</div>
            </div>
          </div>
          {views > 1 && turn === null && <TapArrows back={can.back} next={can.next} />}
          {turn !== null && (
            <div className="paged-turning" data-flat={shape === 'portrait' ? '' : undefined} aria-hidden inert>
              {shape === 'landscape' ? (
                <>
                  {copy(low, 'left')}
                  {copy(high, 'right')}
                </>
              ) : copy(high)}
              <PaperTurn
                key={`${view}-${turn}`}
                testId="paged-turn"
                backwards={turn < view}
                front={copy(low, shape === 'landscape' ? 'right' : undefined)}
                back={shape === 'landscape' ? copy(high, 'left') : <div className="paged-blank" />}
                onDone={() => setPlace({ view: turn, turn: null })}
              />
            </div>
          )}
        </div>
        {views > 1 && (
          <div className="little-book-footer paged-footer">
            <button type="button" aria-label="Previous page" aria-disabled={view === 0} onClick={() => step(-1)}><ArrowLeft size={18} aria-hidden /></button>
            <span className="book-hint">
              <span aria-hidden><span className="paged-hint-mouse">scroll or tap to turn the page</span><span className="paged-hint-touch">tap or swipe to turn the page</span></span>
              <span role="status"><span className="sr-only">Page </span>{(turn ?? view) + 1}<span aria-hidden> / </span><span className="sr-only"> of </span>{views}</span>
            </span>
            <button type="button" aria-label="Next page" aria-disabled={view === views - 1} onClick={() => step(1)}><ArrowRight size={18} aria-hidden /></button>
          </div>
        )}
      </div>
    </TurnPage.Provider>
  )
}
