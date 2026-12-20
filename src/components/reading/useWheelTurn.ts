import { useRef } from 'react'

/** Scrolling turns the pages, one per gesture: a trackpad keeps sending wheel
 *  events after the fingers lift, and that must not flip through the whole book.
 *  `rest` is how long the next turn waits, in ms. */
export function useWheelTurn(turn: (by: 1 | -1) => void, busy: boolean, rest = 1700) {
  const wheel = useRef({ sum: 0, last: 0, turned: 0 })
  return (event: React.WheelEvent) => {
    // a pinch on a trackpad arrives as ctrl + wheel
    if (event.ctrlKey) return
    const w = wheel.current
    const now = performance.now()
    const paused = now - w.last > 160
    w.last = now
    if (paused) {
      w.sum = 0
      w.turned = 0
    }
    if (busy || now - w.turned < rest) return
    w.sum += event.deltaMode === 1 ? event.deltaY * 30 : event.deltaY
    if (Math.abs(w.sum) < 40) return
    turn(w.sum > 0 ? 1 : -1)
    w.sum = 0
    w.turned = now
  }
}
