// One reader for every deck, floating over the softened page in the same frame as
// the About book. On a wide screen a deck keeps its landscape shape, each slide
// lying across both halves while the pages bend as they turn; an upright document
// (the resume) lies open as a book, two pages side by side. On phones and tall
// screens it is one flat page at a time. Pages load as they are needed: the one
// being read first, then the next two in the direction of reading, and the one
// before. A tap on the right-hand page turns it forward, a tap on the left-hand page
// turns back; scrolling, swiping, the arrows and the keys still turn it too.
import { useCallback, useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Download, FileText, Maximize, ZoomIn, ZoomOut } from 'lucide-react'
import { PaperTurn } from '../../components/reading/PaperTurn'
import { useWheelTurn } from '../../components/reading/useWheelTurn'
import { MAX_ZOOM, useZoomPan } from '../../components/reading/useZoomPan'
import { DECK_INFO, deckOf, deckPage, deckPdf, type DeckId } from '../../content/projects'
import { RESUME } from '../../content/site'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'
import { fetchPage } from './deckPages'
import { journey } from './journey'
import '../../components/reading/BookFrame.css'
import './DeckReader.css'

type Extra = { text: string[]; links: { page: number; href: string; box: number[] }[] }
const EXTRAS = import.meta.glob<{ default: Extra }>(['../../content/decks/*.json', '!../../content/decks/manifest.json'])

const BOOK = '(min-width: 900px) and (min-aspect-ratio: 5/4)'
const matches = (q: string) => window.matchMedia(q).matches

function useBookView() {
  const [book, setBook] = useState(() => matches(BOOK))
  useEffect(() => {
    const m = window.matchMedia(BOOK)
    const on = () => setBook(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return book
}

/** One side of the open book: half a slide, or a whole upright page. */
function Half({ src, side, whole }: { src: string; side: 'left' | 'right'; whole: boolean }) {
  return <div className={`deck-half deck-half-${side} ${whole ? 'deck-half-whole' : ''}`}><img src={src} alt="" draggable={false} /></div>
}

export default function DeckReader({ id }: { id: DeckId }) {
  useLayer(true, journey.closeDeck)
  usePageLock()
  const { pages, width, height } = deckOf(id)
  const { title, accent, ink } = DECK_INFO[id]
  const book = useBookView()
  /** Both pages of an upright document are on show, so there is nothing to turn. */
  const spread = book && width < height
  const [still] = useState(() => matches('(prefers-reduced-motion: reduce)'))
  const [extra, setExtra] = useState<Extra | null>(null)
  const [{ page, turn }, setPlace] = useState<{ page: number; turn: number | null }>({ page: 1, turn: null })
  const [opening, setOpening] = useState(book && !still)
  const [forward, setForward] = useState(true)
  const [failed, setFailed] = useState<Set<number>>(() => new Set())
  const [ready, setReady] = useState<Set<number>>(() => new Set())
  const shown = turn ?? page

  /* ---- loading: each page once (deckPages.ts), the current one first */
  const load = useCallback(
    (n: number) => {
      if (n < 1 || n > pages) return Promise.resolve()
      return fetchPage(deckPage(id, n)).then((ok) => {
        if (ok) {
          setReady((r) => (r.has(n) ? r : new Set(r).add(n)))
          setFailed((f) => {
            if (!f.has(n)) return f
            const next = new Set(f)
            next.delete(n)
            return next
          })
        } else setFailed((f) => (f.has(n) ? f : new Set(f).add(n)))
      })
    },
    [id, pages],
  )
  useEffect(() => {
    let live = true
    load(shown).then(() => {
      if (!live) return
      // tapping through quickly never waits on a page
      const on = forward ? 1 : -1
      load(shown + on)
      load(shown - on)
      load(shown + 2 * on)
    })
    return () => {
      live = false
    }
  }, [load, shown, forward])
  useEffect(() => {
    EXTRAS[`../../content/decks/${id}.json`]?.().then((m) => setExtra(m.default))
  }, [id])

  /* ---- turning */
  const wanted = useRef(1)
  const zoomRef = useRef<() => void>(() => {})
  const go = useCallback(
    async (to: number) => {
      const target = Math.min(pages, Math.max(1, to))
      if (target === wanted.current) return
      setForward(target > wanted.current)
      wanted.current = target
      zoomRef.current()
      setOpening(false)
      // don't turn to a blank page, but don't wait for ever either
      await Promise.race([load(target), new Promise((r) => setTimeout(r, 1500))])
      if (wanted.current !== target) return
      setPlace((p) => (book && !still ? { page: p.turn ?? p.page, turn: target } : { page: target, turn: null }))
    },
    [book, still, load, pages],
  )
  const step = useCallback((by: number) => (spread ? undefined : go(wanted.current + by)), [go, spread])
  const { boxRef, contentRef, zoom, zoomed, style, zoomBy, panBy, fit } = useZoomPan({
    onSwipe: step,
    // the right-hand page turns over to the left, the left-hand page back to the right
    onTap: ({ x }, page) => step(x < page.left + page.width / 2 ? -1 : 1),
  })
  useEffect(() => {
    zoomRef.current = fit
  })

  const onWheel = useWheelTurn(step, zoomed || opening || turn !== null)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('select') || e.metaKey || e.ctrlKey || e.altKey) return
    const pan: Record<string, [number, number]> = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }
    if (zoomed && pan[e.key]) panBy(...pan[e.key]!)
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') step(1)
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') step(-1)
    else if (e.key === 'Home') step(1 - wanted.current)
    else if (e.key === 'End') step(pages - wanted.current)
    else if (e.key === '+' || e.key === '=') zoomBy(1.4)
    else if (e.key === '-') zoomBy(1 / 1.4)
    else if (e.key === '0') fit()
    else return
    e.preventDefault()
  }

  const src = (n: number) => deckPage(id, n)
  const low = turn === null ? page : Math.min(page, turn)
  const high = turn === null ? page : Math.max(page, turn)
  const asBook = spread || (book && !zoomed)
  const half = (side: 'left' | 'right', n: number) => <Half side={side} whole={spread} src={src(spread ? (side === 'left' ? 1 : 2) : n)} />
  const links = turn === null && !opening ? (extra?.links.filter((l) => spread || l.page === page) ?? []) : []
  const ratio = (spread ? 2 * width : width) / height

  return (
    <Dialog.Content
      className="book-frame deck-reader"
      data-lenis-prevent
      aria-describedby={undefined}
      onKeyDown={onKeyDown}
      // a tap beside the book doesn't lose the visitor's place in it
      onPointerDownOutside={(e) => e.preventDefault()}
      onCloseAutoFocus={(e) => {
        e.preventDefault()
        journey.refocus('deck')
      }}
      onOpenAutoFocus={(e) => {
        e.preventDefault()
        ;(e.currentTarget as HTMLElement | null)?.focus()
      }}
    >
      <Dialog.Close className="book-close" aria-label="Close project">×</Dialog.Close>
      <div className="book-window deck-window" onWheel={onWheel}>
        <div
          ref={boxRef}
          className={`deck-stage ${zoomed ? 'deck-stage-zoomed' : ''}`}
          style={{ aspectRatio: ratio }}
          data-testid="deck-stage"
          data-page={shown}
        >
          <div
            ref={contentRef}
            className="deck-fit"
            role="group"
            aria-label={spread ? title : `${title}, page ${shown} of ${pages}`}
            style={{ ...style, aspectRatio: ratio, width: `min(100cqw, calc(100cqh * ${ratio}))` }}
          >
            {asBook ? (
              <>
                <div className="deck-edges" aria-hidden />
                <div className={opening ? 'deck-hidden' : undefined}>{half('left', turn !== null && turn < page ? turn : page)}</div>
                {half('right', turn !== null && turn > page ? turn : page)}
                {opening && (
                  <div className="deck-cover" data-testid="deck-cover" onAnimationEnd={(e) => e.target === e.currentTarget && setOpening(false)} aria-hidden>
                    <div className="deck-cover-front" style={{ background: accent, color: ink }}><strong>{title}</strong><span>Ankita Pahwa</span></div>
                    <div className="deck-cover-back">{half('left', 1)}</div>
                  </div>
                )}
                {turn !== null && (
                  <PaperTurn
                    key={`${page}-${turn}`}
                    testId="deck-turn"
                    backwards={turn < page}
                    front={half('right', low)}
                    back={half('left', high)}
                    onDone={() => setPlace({ page: turn, turn: null })}
                  />
                )}
              </>
            ) : (
              <img key={shown} className={`deck-flat ${still || zoomed ? '' : forward ? 'deck-from-right' : 'deck-from-left'}`} src={src(shown)} alt="" draggable={false} />
            )}
            {/* where a tap turns the page: shown on a mouse as the page's edge and an arrow */}
            {!spread && !zoomed && (
              <div className="deck-taps" aria-hidden>
                <span className="deck-tap deck-tap-back" data-off={shown === 1 ? '' : undefined}><i><ChevronLeft size={20} /></i></span>
                <span className="deck-tap deck-tap-next" data-off={shown === pages ? '' : undefined}><i><ChevronRight size={20} /></i></span>
              </div>
            )}
            {links.map((l) => (
              <a
                key={`${l.href}${l.box[1]}`}
                className="deck-link"
                href={l.href}
                target={l.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={l.href.replace(/^mailto:|^https?:\/\/(www\.)?/, '')}
                style={
                  spread
                    ? { left: `${(l.box[0]! + (l.page - 1) * 100) / 2}%`, top: `${l.box[1]}%`, width: `${l.box[2]! / 2}%`, height: `${l.box[3]}%` }
                    : { left: `${l.box[0]}%`, top: `${l.box[1]}%`, width: `${l.box[2]}%`, height: `${l.box[3]}%` }
                }
              />
            ))}
          </div>
          {!ready.has(shown) && !failed.has(shown) && <p className="deck-wait">Loading page {shown}…</p>}
          {failed.has(shown) && (
            <div className="deck-failed" role="alert">
              <p>This page didn’t load.</p>
              <button type="button" onClick={() => load(shown)}>Try again</button>
              <a href={deckPdf(id)} target="_blank" rel="noreferrer">Open the PDF</a>
            </div>
          )}
        </div>

        <p className="book-status" role="status">
          {spread ? `${pages} pages` : `Page ${shown} of ${pages}`} · <Dialog.Title asChild><span>{title}</span></Dialog.Title>
        </p>
        <div className="deck-controls">
          {!spread && (
            <div className="little-book-footer">
              <button type="button" aria-label="Previous page" disabled={shown === 1} onClick={() => step(-1)}><ArrowLeft size={18} aria-hidden /></button>
              <span className="book-hint" aria-hidden>
                <span className="deck-hint-mouse">scroll or tap to turn the page</span>
                <span className="deck-hint-touch"><span>tap or swipe to turn,</span> <span>pinch to zoom</span></span>
                {width > height && <span className="deck-hint-turn">turn sideways for a bigger page</span>}
              </span>
              <button type="button" aria-label="Next page" disabled={shown === pages} onClick={() => step(1)}><ArrowRight size={18} aria-hidden /></button>
            </div>
          )}
          <div className="deck-tools" role="group" aria-label="View">
            {!spread && (
              <label className="deck-picker">
                <span className="sr-only">Go to page</span>
                <select value={shown} onChange={(e) => go(Number(e.target.value))}>
                  {Array.from({ length: pages }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                </select>
                <span aria-hidden>/ {pages}</span>
              </label>
            )}
            <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => zoomBy(1 / 1.5)}><ZoomOut size={18} aria-hidden /></button>
            <span className="deck-zoom" aria-hidden>{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => zoomBy(1.5)}><ZoomIn size={18} aria-hidden /></button>
            <button type="button" aria-label="Fit page" disabled={!zoomed} onClick={fit}><Maximize size={17} aria-hidden /></button>
            <a href={deckPdf(id)} target="_blank" rel="noreferrer" aria-label="Open the PDF in a new tab"><FileText size={17} aria-hidden /><span>PDF</span></a>
            {id === 'resume' && <a href={deckPdf(id)} download={RESUME.filename} aria-label="Save the PDF"><Download size={17} aria-hidden /><span>Save</span></a>}
          </div>
        </div>
        {extra && <p className="sr-only">{spread ? extra.text.join('\n') : extra.text[shown - 1]}</p>}
      </div>
    </Dialog.Content>
  )
}
