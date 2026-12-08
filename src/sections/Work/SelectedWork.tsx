// Holds the place of the project ring and loads it (three.js, post-processing)
// only once the hero story is over, so it never competes with the intro.
import { lazy, Suspense } from 'react'
import { useExperience } from '../../experience/ExperienceProvider'
import { SCROLL_LENGTH } from './projects'

const WorkRing = lazy(() => import('./WorkRing'))

const placeholder = <div id="work" aria-hidden style={{ height: `calc(100svh + ${SCROLL_LENGTH}svh)`, background: '#d6efeb' }} />

export function SelectedWork() {
  const { phase } = useExperience()
  const ready = phase === 'hero-ready' || phase === 'portfolio'
  if (!ready) return placeholder
  return (
    <Suspense fallback={placeholder}>
      <WorkRing />
    </Suspense>
  )
}
