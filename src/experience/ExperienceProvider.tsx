// The site's story, start to finish:
//   Chapter 01-03  her hero video: name, sunflowers, laptop (driven by its own media time)
//   Chapter 04     the interactive portfolio (Ankita Desktop)
//
// The site opens on Ankita's film, on every load (the Replay button plays it
// again); reduced motion skips the film entirely.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { useDeviceCapabilities } from '../hooks/useDeviceCapabilities'

export type ExperiencePhase = 'ankita-hero' | 'hero-ready' | 'portfolio'

type Experience = {
  phase: ExperiencePhase
  setPhase: (p: ExperiencePhase) => void
  /** Start the hero on its finished composition (reduced motion). */
  heroStartFinished: boolean
}

const Ctx = createContext<Experience | null>(null)

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const caps = useDeviceCapabilities()
  const [heroStartFinished] = useState(() => caps.reducedMotion)
  const [phase, setPhaseState] = useState<ExperiencePhase>(heroStartFinished ? 'hero-ready' : 'ankita-hero')
  const phaseRef = useRef(phase)

  const setPhase = useCallback((p: ExperiencePhase) => {
    if (phaseRef.current === p) return
    phaseRef.current = p
    setPhaseState(p)
  }, [])

  const value = useMemo<Experience>(() => ({ phase, setPhase, heroStartFinished }), [phase, setPhase, heroStartFinished])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useExperience() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useExperience must be used inside <ExperienceProvider>')
  return v
}
