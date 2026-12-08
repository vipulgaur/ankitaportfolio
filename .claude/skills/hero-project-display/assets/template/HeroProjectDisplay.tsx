// Hero-Project-Display: a pinned, scroll-driven 3D ring of project cards.
//
// The section is tall (100vh + scrollLength vh); its inner stage is CSS-sticky,
// so the browser does the pinning (no pin-spacer jank under Lenis). A
// ScrollTrigger only reads progress 0..1 into the store; the WebGL scene turns
// that into motion.
import { Suspense, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { heroStore } from './store'
import type { HeroProject } from './types'
import type { RingConfig } from './scene/Ring'
import { Scene } from './scene/Scene'
import { ProjectTitle } from './ProjectTitle'
import { HeroFallback } from './HeroFallback'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const DEFAULT_CONFIG: RingConfig = {
  slots: 22,
  cardSize: [1.6, 2.1],
  gap: 0.3,
  scrollTurns: 0.5,
  smoothing: 0.35,
  cameraDistance: 0.85,
  fov: 48,
}

function canRenderWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

export function HeroProjectDisplay({
  projects,
  scrollLength = 300,
  config,
}: {
  projects: HeroProject[]
  /** Extra scroll distance (in vh) the hero stays pinned for. */
  scrollLength?: number
  config?: Partial<RingConfig>
}) {
  const section = useRef<HTMLElement>(null)
  const ringConfig = useMemo(() => ({ ...DEFAULT_CONFIG, ...config }), [config])
  const [quality, setQuality] = useState<'high' | 'low'>('high')
  const [dpr, setDpr] = useState(1.75)

  const fallback = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || !canRenderWebGL(),
    [],
  )

  useGSAP(
    () => {
      if (!section.current) return
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          heroStore.progress = self.progress
        },
      })
    },
    { scope: section, dependencies: [fallback] },
  )

  if (fallback) return <HeroFallback projects={projects} />

  return (
    <section
      ref={section}
      aria-label="Selected projects"
      style={{ height: `calc(100vh + ${scrollLength}vh)` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#030306]">
        <Canvas dpr={dpr} gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ near: 0.1, far: 100 }}>
          <PerformanceMonitor
            onDecline={() => {
              setDpr(1)
              setQuality('low')
            }}
          />
          <Suspense fallback={null}>
            <Scene projects={projects} config={ringConfig} quality={quality} />
          </Suspense>
        </Canvas>
        <ProjectTitle projects={projects} />
        {/* Real links for keyboard and screen-reader users; the canvas is decorative to them. */}
        <ul className="sr-only">
          {projects.map((p) => (
            <li key={p.title}>{p.href ? <a href={p.href}>{p.title}</a> : p.title}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
