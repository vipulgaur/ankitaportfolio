// Holds the page still under a dialog. Several can be open at once (a deck over
// its note); the page moves again when the last one closes. The desktop has its
// own lock, so a smooth scroll it already stopped is left stopped.
import { useEffect } from 'react'
import { getLenis } from './useSmoothScroll'

let holders = 0
let release = () => {}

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
    return () => {
      if (--holders === 0) release()
    }
  }, [on])
}
