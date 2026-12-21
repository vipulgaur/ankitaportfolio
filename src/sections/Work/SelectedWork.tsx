// Holds the place of the project ring and shows it (three.js, post-processing) only
// once the hero story is over, so it never competes with the intro, and then only
// when the visitor pauses (or nears it), so its setup never lands mid-scroll: on the
// dive into the laptop, say. Its code is fetched a little earlier, once the page has
// loaded and the browser is quiet, so it is ready the moment it is wanted.
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useExperience } from '../../experience/ExperienceProvider'
import { prefetchWhenIdle, whenStill } from '../../lib/whenIdle'
import { SCROLL_LENGTH } from './projects'

const loadWorkRing = () => import('./WorkRing')
const WorkRing = lazy(loadWorkRing)

/** After the page's own load (the film's first frame included), when the browser is quiet. */
function usePrefetchAfterLoad() {
  useEffect(() => {
    let cancel = () => {}
    const start = () => (cancel = prefetchWhenIdle(loadWorkRing))
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      cancel()
    }
  }, [])
}

const holderStyle = { height: `calc(100svh + ${SCROLL_LENGTH}svh)`, background: '#d6efeb' }

export function SelectedWork() {
  const { phase } = useExperience()
  usePrefetchAfterLoad()
  const ready = phase === 'hero-ready' || phase === 'portfolio'
  const holder = useRef<HTMLDivElement>(null)
  const [wanted, setWanted] = useState(false)
  useEffect(() => {
    if (!ready || wanted) return
    const cancel = whenStill(() => setWanted(true))
    // heading for it without a pause (half a screen away): no more waiting. (From the
    // desktop it is still further off than that, so landing there doesn't count.)
    const near = new IntersectionObserver(([e]) => e?.isIntersecting && setWanted(true), { rootMargin: '50% 0px' })
    if (holder.current) near.observe(holder.current)
    return () => {
      cancel()
      near.disconnect()
    }
  }, [ready, wanted])
  const placeholder = <div ref={holder} id="work" aria-hidden style={holderStyle} />
  if (!ready || !wanted) return placeholder
  return (
    <Suspense fallback={placeholder}>
      <WorkRing />
    </Suspense>
  )
}
