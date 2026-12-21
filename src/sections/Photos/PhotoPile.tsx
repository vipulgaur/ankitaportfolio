// The Camera roll folder: the same prints in a messy pile on a table, to flick
// through one at a time. What has been seen lands on the left, what is still to come
// waits on the right, and the one in the middle opens at full size on a tap. The roll
// goes round, so there are prints on both sides from the first photo to the last.
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { PHOTOS } from '../../content/site'
import { Doodle } from '../../components/doodles/Doodle'
import { useWheelTurn } from '../../components/reading/useWheelTurn'
import './Photos.css'
import { loadPhotoViewer } from './loadPhotoViewer'

const PhotoViewer = lazy(loadPhotoViewer)

const COUNT = PHOTOS.length
/** How far a print is from the one in the middle, the short way round the roll. */
const steps = (i: number, at: number) => {
  const on = (i - at + COUNT) % COUNT
  return on > COUNT / 2 ? on - COUNT : on
}
/** Prints to show in each pile; one more waits unseen underneath. */
const DEEP = 4
/** A number between -1 and 1 for each print: always the same one, no pattern to see. */
const loose = (i: number, step: number) => (((i + 1) * step) % 17) / 8 - 1

export function PhotoPile({ corner }: { corner: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const table = useRef<HTMLDivElement>(null)
  const middle = useRef<HTMLButtonElement>(null)
  const [at, setAt] = useState(0)
  const [viewing, setViewing] = useState(false)
  /** The prints are being thrown on the table, right after the folder opens. */
  const [dealing, setDealing] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setDealing(false), 1100)
    return () => window.clearTimeout(id)
  }, [])

  const go = useCallback((by: number) => setAt((i) => (i + by + COUNT) % COUNT), [])
  const onWheel = useWheelTurn(go, false, 300)

  // arrow keys work wherever the focus is in the folder
  useEffect(() => {
    const host = root.current?.closest<HTMLElement>('[role=dialog]') ?? root.current
    if (!host) return
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      const by = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]
      const to = { Home: 0, End: COUNT - 1 }[e.key]
      if (by === undefined && to === undefined) return
      e.preventDefault()
      if (by !== undefined) go(by)
      else setAt(to!)
    }
    host.addEventListener('keydown', onKey)
    return () => host.removeEventListener('keydown', onKey)
  }, [go])
  // the focus stays with the print in the middle
  useEffect(() => {
    const had = document.activeElement
    if (had !== middle.current && had?.classList.contains('pile-print')) middle.current?.focus({ preventScroll: true })
  }, [at])

  const drag = useRef<{ x: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const onPointerDown = (e: React.PointerEvent) => {
    dragged.current = false
    if (e.button === 0) drag.current = { x: e.clientX, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved) {
      if (Math.abs(dx) < 6) return
      d.moved = true
      dragged.current = true
      e.currentTarget.setPointerCapture(e.pointerId)
      table.current!.dataset.dragging = ''
    }
    table.current!.style.setProperty('--drag', `${dx}px`)
    table.current!.style.setProperty('--lean', `${dx * 0.03}deg`)
  }
  const onPointerEnd = (e: React.PointerEvent) => {
    const d = drag.current
    drag.current = null
    delete table.current!.dataset.dragging
    table.current!.style.removeProperty('--drag')
    table.current!.style.removeProperty('--lean')
    if (!d?.moved || e.type === 'pointercancel') return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 44) go(dx < 0 ? 1 : -1)
  }

  return (
    <>
      <div ref={root} className="pile" onWheel={onWheel}>
        <div className="pile-sheet">
          {corner}
          <div
            ref={table}
            className="pile-table"
            data-testid="photo-pile"
            data-dealing={dealing || undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onClickCapture={(e) => {
              if (!dragged.current) return
              dragged.current = false
              e.preventDefault()
              e.stopPropagation()
            }}
          >
            {(['star', 'heart', 'flower', 'squiggle'] as const).map((name) => <Doodle key={name} name={name} className="pile-doodle" />)}
            <h4 className="pile-title">Camera roll<Doodle name="camera" /></h4>
            {PHOTOS.map((photo, i) => {
              const from = steps(i, at)
              if (Math.abs(from) > DEEP + 1) return null
              const side = Math.sign(from)
              return (
                <button
                  key={photo.id}
                  ref={from === 0 ? middle : undefined}
                  type="button"
                  className="pile-print"
                  data-side={side}
                  data-under={Math.abs(from) > DEEP || undefined}
                  aria-hidden={from !== 0 || undefined}
                  tabIndex={from === 0 ? 0 : -1}
                  aria-label={from === 0 ? `Open photo ${i + 1} of ${PHOTOS.length}: ${photo.alt}` : undefined}
                  onClick={() => (from === 0 ? setViewing(true) : go(side))}
                  style={{ '--side': side, '--n': Math.abs(from), '--jx': loose(i, 7), '--jy': loose(i, 11), '--jr': loose(i, 5), zIndex: from === 0 ? 60 : 50 - Math.abs(from) } as React.CSSProperties}
                >
                  <img
                    src={`/media/camera-roll/${photo.id}-thumb.webp`}
                    srcSet={`/media/camera-roll/${photo.id}-thumb.webp 520w, /media/camera-roll/${photo.id}.webp 1200w`}
                    sizes={Math.abs(from) <= 1 ? '520px' : '260px'}
                    alt=""
                    decoding="async"
                    draggable={false}
                  />
                </button>
              )
            })}
          </div>
        </div>
        <div className="little-book-footer pile-footer">
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)}><ArrowLeft size={18} aria-hidden /></button>
          <span className="book-hint"><span role="status" aria-label={`Photo ${at + 1} of ${PHOTOS.length}`}>{at + 1} / {PHOTOS.length}</span> scroll or swipe to flick through</span>
          <button type="button" aria-label="Next photo" onClick={() => go(1)}><ArrowRight size={18} aria-hidden /></button>
        </div>
      </div>
      {viewing && (
        <Suspense fallback={null}>
          <PhotoViewer at={at} onMove={setAt} onClose={() => setViewing(false)} onClosed={() => middle.current?.focus({ preventScroll: true })} />
        </Suspense>
      )}
    </>
  )
}
