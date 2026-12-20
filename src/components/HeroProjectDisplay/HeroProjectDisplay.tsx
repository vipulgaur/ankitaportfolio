// Hero-Project-Display: a pinned, scroll-driven 3D ring of project cards.
//
// The section is tall (100vh + scrollLength vh); its inner stage is CSS-sticky,
// so the browser does the pinning (no pin-spacer jank under Lenis). A
// ScrollTrigger only reads progress 0..1 into the store; the WebGL scene turns
// that into motion.
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { heroStore } from './store'
import type { HeroProject } from './types'
import type { RingConfig } from './scene/Ring'
import { Scene, ROOM } from './scene/Scene'
import { ProjectTitle } from './ProjectTitle'
import { HeroFallback } from './HeroFallback'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const DEFAULT_CONFIG: RingConfig = {
  slots: 18,
  cardSize: [1.6, 2.0],
  gap: 0.16,
  scrollTurns: 0.5,
  smoothing: 0.35,
  cameraDistance: 0.95,
  fov: 46,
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
  id,
  paused = false,
  children,
}: {
  projects: HeroProject[]
  /** Section id, for in-page links. */
  id?: string
  /** Hold the last picture instead of drawing on, while something covers the ring. */
  paused?: boolean
  /** Extra overlay on the sticky stage (a heading, a hint). */
  children?: ReactNode
  /** Extra scroll distance (in vh) the hero stays pinned for. */
  scrollLength?: number
  config?: Partial<RingConfig>
}) {
  const section = useRef<HTMLElement>(null)
  const ringConfig = useMemo(() => ({ ...DEFAULT_CONFIG, ...config }), [config])
  const [quality, setQuality] = useState<'high' | 'low'>('high')
  // full retina: the words on the cards and the thin rails need it. A busy GPU first gives
  // up the reflections, then some of the resolution, but never so much that they blur
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, 2))

  // Render only while the section is on (or near) the screen.
  const [inView, setInView] = useState(false)
  // Render a few frames right after mounting, while the ring is still off
  // screen: shaders compile and textures upload then, instead of as a hitch
  // the moment the visitor scrolls into it.
  const [warming, setWarming] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setWarming(false), 1200)
    return () => clearTimeout(id)
  }, [])
  useEffect(() => {
    const el = section.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '25% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const fallback = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || !canRenderWebGL(),
    [],
  )

  useGSAP(
    () => {
      if (!section.current) return
      heroStore.enter = 0
      heroStore.build = 0
      // arrival: the cards assemble and the camera cranes down as the section comes up
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top 90%',
        end: 'top 5%',
        onUpdate: (self) => {
          heroStore.enter = self.progress
        },
        onLeave: () => {
          heroStore.enter = 1
        },
      })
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

  if (fallback) return <HeroFallback projects={projects} id={id}>{children}</HeroFallback>

  return (
    <section
      ref={section}
      id={id}
      aria-label="Selected projects"
      style={{ height: `calc(100svh + ${scrollLength}svh)`, background: ROOM }}
      className="relative"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden" style={{ background: ROOM }}>
        <Canvas
          frameloop={(inView && !paused) || warming ? 'always' : 'never'}
          dpr={dpr}
          gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
          camera={{ near: 0.1, far: 100 }}
          aria-hidden
        >
          <PerformanceMonitor
            onDecline={() => {
              if (quality === 'high') setQuality('low')
              else setDpr(Math.min(window.devicePixelRatio || 1, 1.5))
            }}
          />
          <Suspense fallback={null}>
            <Scene projects={projects} config={ringConfig} quality={quality} />
          </Suspense>
        </Canvas>
        <ProjectTitle projects={projects} />
        {children}
        {/* Real links for keyboard and screen-reader users; the canvas is decorative to them. */}
        <ul className="sr-only">
          {projects.map((p) => (
            <li key={p.title}>
              {p.onOpen ? (
                <button type="button" onClick={p.onOpen}>
                  {p.title}: {p.subtitle}
                </button>
              ) : p.href ? (
                <a href={p.href} target="_blank" rel="noreferrer">
                  {p.title}: {p.subtitle} (opens in a new tab)
                </a>
              ) : (
                p.title
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
