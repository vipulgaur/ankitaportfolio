// Zooming and panning for the deck reader and the photo viewer: pinch, double
// tap, trackpad pinch, buttons, drag. At the fitted size a sideways swipe turns
// the page instead; once zoomed in, dragging only ever moves the picture. Where a
// tap on the page has a job of its own (`onTap`, the deck reader turns the page), a
// double tap no longer zooms in at the fitted size, so the tap needn't wait to see
// whether a second one follows.
import { useCallback, useEffect, useRef, useState } from 'react'

export const MAX_ZOOM = 5
type View = { s: number; x: number; y: number }
const FIT: View = { s: 1, x: 0, y: 0 }

type Options = {
  onSwipe: (direction: 1 | -1) => void
  /** A tap on the picture at its fitted size: where (client px), and the picture's box. */
  onTap?: (at: { x: number; y: number }, picture: DOMRect) => void
}

export function useZoomPan({ onSwipe, onTap }: Options) {
  /** The window onto the picture, and the picture at its fitted size. */
  const box = useRef<HTMLDivElement | null>(null)
  const content = useRef<HTMLDivElement | null>(null)
  const [view, setView] = useState<View>(FIT)
  const [dragging, setDragging] = useState(false)
  const now = useRef(view)
  const swipe = useRef(onSwipe)
  const tap = useRef(onTap)
  useEffect(() => {
    now.current = view
    swipe.current = onSwipe
    tap.current = onTap
  })

  const apply = useCallback((s: number, x: number, y: number) => {
    const b = box.current
    const c = content.current
    const scale = Math.min(MAX_ZOOM, Math.max(1, s))
    if (scale <= 1.01 || !b || !c) {
      now.current = FIT
      return setView(FIT)
    }
    // the edges never come further in than the edges of the window
    const mx = Math.max(0, (c.offsetWidth * scale - b.clientWidth) / 2)
    const my = Math.max(0, (c.offsetHeight * scale - b.clientHeight) / 2)
    now.current = { s: scale, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) }
    setView(now.current)
  }, [])

  /** Zoom by a factor around a point (client px); around the middle by default. */
  const zoomBy = useCallback(
    (factor: number, at?: { x: number; y: number }) => {
      const r = box.current?.getBoundingClientRect()
      const v = now.current
      const s = Math.min(MAX_ZOOM, Math.max(1, v.s * factor))
      const cx = r && at ? at.x - r.left - r.width / 2 : 0
      const cy = r && at ? at.y - r.top - r.height / 2 : 0
      apply(s, cx - (cx - v.x) * (s / v.s), cy - (cy - v.y) * (s / v.s))
    },
    [apply],
  )
  const panBy = useCallback((dx: number, dy: number) => apply(now.current.s, now.current.x + dx, now.current.y + dy), [apply])
  const fit = useCallback(() => apply(1, 0, 0), [apply])

  const moved = useRef(false)
  const [node, setNode] = useState<HTMLDivElement | null>(null)
  const boxRef = useCallback((el: HTMLDivElement | null) => {
    box.current = el
    setNode(el)
  }, [])

  useEffect(() => {
    if (!node) return
    const fingers = new Map<number, { x: number; y: number }>()
    let start = { x: 0, y: 0 }
    let lastTap = { t: 0, x: 0, y: 0 }
    let pinched = false

    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (fingers.size === 1) {
        start = { x: e.clientX, y: e.clientY }
        moved.current = false
        pinched = false
      } else pinched = true
    }
    const move = (e: PointerEvent) => {
      const before = fingers.get(e.pointerId)
      if (!before) return
      const here = { x: e.clientX, y: e.clientY }
      if (Math.hypot(here.x - start.x, here.y - start.y) > 8) moved.current = true
      if (fingers.size === 2) {
        const other = [...fingers.entries()].find(([id]) => id !== e.pointerId)![1]
        const was = Math.hypot(before.x - other.x, before.y - other.y)
        const is = Math.hypot(here.x - other.x, here.y - other.y)
        if (was > 0) zoomBy(is / was, { x: (here.x + other.x) / 2, y: (here.y + other.y) / 2 })
      } else if (now.current.s > 1 && moved.current) {
        setDragging(true)
        panBy(here.x - before.x, here.y - before.y)
      }
      fingers.set(e.pointerId, here)
    }
    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId)) return
      setDragging(false)
      if (fingers.size || pinched || e.type === 'pointercancel') return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      if (now.current.s === 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) return swipe.current(dx < 0 ? 1 : -1)
      if (moved.current) return
      if (tap.current && now.current.s === 1) {
        // a link on the page is opened, not turned past
        if ((e.target as Element | null)?.closest?.('a, button')) return
        const picture = content.current?.getBoundingClientRect()
        const inside = picture && e.clientX >= picture.left && e.clientX <= picture.right && e.clientY >= picture.top && e.clientY <= picture.bottom
        if (inside) tap.current({ x: e.clientX, y: e.clientY }, picture)
        return
      }
      const t = performance.now()
      if (t - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
        lastTap = { t: 0, x: 0, y: 0 }
        if (now.current.s > 1) fit()
        else zoomBy(2.5, { x: e.clientX, y: e.clientY })
      } else lastTap = { t, x: e.clientX, y: e.clientY }
    }
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && now.current.s === 1) return
      e.preventDefault()
      // trackpads report a pinch as ctrl + wheel
      if (e.ctrlKey) zoomBy(Math.exp(-e.deltaY * 0.01), { x: e.clientX, y: e.clientY })
      else panBy(-e.deltaX, -e.deltaY)
    }
    // a drag that ends on a link must not open it
    const click = (e: MouseEvent) => {
      if (!moved.current) return
      e.preventDefault()
      e.stopPropagation()
    }
    const resize = new ResizeObserver(() => apply(now.current.s, now.current.x, now.current.y))
    resize.observe(node)
    node.addEventListener('pointerdown', down)
    node.addEventListener('click', click, true)
    node.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      resize.disconnect()
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('click', click, true)
      node.removeEventListener('wheel', wheel)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [node, apply, fit, panBy, zoomBy])

  return {
    boxRef,
    contentRef: content,
    zoom: view.s,
    zoomed: view.s > 1,
    style: {
      transform: view.s === 1 ? undefined : `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
      transition: dragging ? 'none' : 'transform 160ms ease-out',
    },
    zoomBy,
    panBy,
    fit,
  }
}
