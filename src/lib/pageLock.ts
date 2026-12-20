// Holds the page still under a dialog. Several can be open at once (a deck over
// its note); the page moves again when the last one closes.
import { useEffect, useSyncExternalStore } from 'react'
import { getLenis } from './useSmoothScroll'

let holders = 0
let release = () => {}
const watchers = new Set<() => void>()
const tell = () => watchers.forEach((w) => w())

export function usePageLock(on = true) {
  useEffect(() => {
    if (!on) return
    if (holders++ === 0) {
      const html = document.documentElement
      const lenis = getLenis()
      const stopped = !lenis || lenis.isStopped
      const overflow = html.style.overflow
      if (!stopped) lenis.stop()
      html.style.overflow = 'hidden'
      release = () => {
        html.style.overflow = overflow
        if (!stopped) lenis.start()
      }
    }
    tell()
    return () => {
      if (--holders === 0) release()
      tell()
    }
  }, [on])
}

/** Whether something is open over the page: what moves on it can rest meanwhile. */
export const usePageHeld = () =>
  useSyncExternalStore(
    (w) => {
      watchers.add(w)
      return () => watchers.delete(w)
    },
    () => holders > 0,
  )
