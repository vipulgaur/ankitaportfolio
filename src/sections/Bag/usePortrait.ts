import { useSyncExternalStore } from 'react'

/** Tall screens lay the bag out in a tall orbit (same test as layoutBag). */
const PORTRAIT = '(max-aspect-ratio: 19/20)'
export function usePortrait() {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(PORTRAIT)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => matchMedia(PORTRAIT).matches,
  )
}
