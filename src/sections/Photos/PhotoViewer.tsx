// One photo at a time, whole and uncropped: zoom, drag, swipe, arrows.
import { useEffect, useRef, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, Maximize, X, ZoomIn, ZoomOut } from 'lucide-react'
import { MAX_ZOOM, useZoomPan } from '../../components/reading/useZoomPan'
import { PHOTOS } from '../../content/site'
import { useLayer } from '../../lib/layers'
import { usePageLock } from '../../lib/pageLock'

/** Every picture in her camera roll is a square of this many pixels. */
const SIZE = 1200
const full = (i: number) => `/media/camera-roll/${PHOTOS[i]!.id}.webp`

function Viewer({ at, onMove, onClose, onClosed }: { at: number; onMove: (i: number) => void; onClose: () => void; onClosed: (i: number) => void }) {
  useLayer(true, onClose)
  usePageLock()
  const photo = PHOTOS[at]!
  const [sharp, setSharp] = useState<string | null>(null)
  const fitRef = useRef(() => {})
  const go = (by: number) => {
    const next = at + by
    if (next < 0 || next >= PHOTOS.length) return
    fitRef.current()
    onMove(next)
  }
  const { boxRef, contentRef, zoom, zoomed, style, zoomBy, panBy, fit } = useZoomPan({ onSwipe: go })
  useEffect(() => {
    fitRef.current = fit
  })
  // this photo at full size, then the ones either side
  useEffect(() => {
    let live = true
    const image = new Image()
    image.onload = () => {
      if (!live) return
      setSharp(photo.id)
      for (const i of [at + 1, at - 1]) if (PHOTOS[i]) new Image().src = full(i)
    }
    image.src = full(at)
    return () => {
      live = false
    }
  }, [at, photo.id])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const pan: Record<string, [number, number]> = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }
    if (zoomed && pan[e.key]) panBy(...pan[e.key]!)
    else if (e.key === 'ArrowRight') go(1)
    else if (e.key === 'ArrowLeft') go(-1)
    else if (e.key === '+' || e.key === '=') zoomBy(1.4)
    else if (e.key === '-') zoomBy(1 / 1.4)
    else if (e.key === '0') fit()
    else return
    e.preventDefault()
  }

  return (
    <Dialog.Content
      className="photo-viewer"
      aria-describedby={undefined}
      data-lenis-prevent
      onKeyDown={onKeyDown}
      onOpenAutoFocus={(e) => {
        e.preventDefault()
        ;(e.currentTarget as HTMLElement | null)?.focus()
      }}
      onCloseAutoFocus={(e) => {
        e.preventDefault()
        onClosed(at)
      }}
    >
      <header>
        <Dialog.Title className="photo-count">{at + 1} of {PHOTOS.length}</Dialog.Title>
        <div role="group" aria-label="View">
          <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => zoomBy(1 / 1.5)}><ZoomOut size={20} aria-hidden /></button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => zoomBy(1.5)}><ZoomIn size={20} aria-hidden /></button>
          <button type="button" aria-label="Fit photo" disabled={!zoomed} onClick={fit}><Maximize size={19} aria-hidden /></button>
          <Dialog.Close aria-label="Close photo"><X size={23} aria-hidden /></Dialog.Close>
        </div>
      </header>
      <div ref={boxRef} className={`photo-stage ${zoomed ? 'photo-stage-zoomed' : ''}`} data-testid="photo-stage" data-photo={photo.id}>
        <div key={photo.id} className="photo-arrive">
          <div ref={contentRef} style={{ ...style, aspectRatio: 1, width: `min(100cqw, 100cqh, ${SIZE}px)` }}>
            <img src={sharp === photo.id ? full(at) : `/media/camera-roll/${photo.id}-thumb.webp`} alt={photo.alt} draggable={false} />
          </div>
        </div>
      </div>
      <button type="button" className="photo-step photo-prev" aria-label="Previous photo" disabled={at === 0} onClick={() => go(-1)}><ArrowLeft size={22} aria-hidden /></button>
      <button type="button" className="photo-step photo-next" aria-label="Next photo" disabled={at === PHOTOS.length - 1} onClick={() => go(1)}><ArrowRight size={22} aria-hidden /></button>
    </Dialog.Content>
  )
}

export default function PhotoViewer(props: { at: number; onMove: (i: number) => void; onClose: () => void; onClosed: (i: number) => void }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && props.onClose()}>
      <Dialog.Portal><Viewer {...props} /></Dialog.Portal>
    </Dialog.Root>
  )
}
