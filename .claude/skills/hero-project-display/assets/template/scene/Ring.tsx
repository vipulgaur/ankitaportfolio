// The ring of cards, seen from OUTSIDE: cards sit on a cylinder whose centre is
// behind the front card, each facing outward. Side cards therefore recede,
// shrink, turn edge-on and rise toward the horizon: the curved wall from the
// reference. Scroll progress -> target rotation; the actual rotation is
// damped toward it every frame, which (on top of Lenis) gives the heavy,
// inertial "crazy smooth" glide. Per-card focus, pixelation, hover and velocity
// are all computed here and pushed into each card's uniforms; no React state
// changes per frame.
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { easing } from 'maath'
import * as THREE from 'three'
import { heroStore } from '../store'
import type { HeroProject } from '../types'
import { createCardMaterial } from './cardMaterial'

export type RingConfig = {
  /** Card slots around the full ring. Projects repeat to fill it. */
  slots: number
  /** Card size in world units [width, height]. */
  cardSize: [number, number]
  /** Gap between neighbouring cards in world units. */
  gap: number
  /** How many full turns the ring makes across the whole pinned scroll. */
  scrollTurns: number
  /** Seconds-ish smoothing on the ring rotation. Higher = heavier, floatier. */
  smoothing: number
  /** Camera distance to the front card as a multiple of the radius (landscape). Smaller = stronger curve. */
  cameraDistance: number
  /** Vertical field of view (landscape). Wider shows more cards but stretches the edges. */
  fov: number
}

const TAU = Math.PI * 2
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const smooth = (e0: number, e1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function Ring({ projects, config }: { projects: HeroProject[]; config: RingConfig }) {
  const { slots, cardSize, gap, scrollTurns, smoothing } = config
  const radius = (slots * (cardSize[0] + gap)) / TAU
  const step = TAU / slots

  const textures = useTexture(projects.map((p) => p.image))
  const gl = useThree((s) => s.gl)
  useMemo(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    })
  }, [textures, gl])

  const geometry = useMemo(() => new THREE.PlaneGeometry(cardSize[0], cardSize[1], 48, 48), [cardSize])
  const materials = useMemo(
    () =>
      Array.from({ length: slots }, (_, i) =>
        createCardMaterial(textures[i % projects.length], cardSize, heroStore.accent),
      ),
    [slots, textures, projects.length, cardSize],
  )

  const group = useRef<THREE.Group>(null!)
  const rot = useRef({ value: 0, prev: 0, vel: 0 })
  const hover = useRef(new Float32Array(slots))
  const targetAccent = useMemo(() => new THREE.Color(), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const r = rot.current

    // 1. Scroll -> rotation, damped for weight.
    const target = -heroStore.progress * scrollTurns * TAU
    easing.damp(r, 'value', target, smoothing, dt)
    group.current.rotation.y = r.value

    // 2. Angular velocity, normalised and damped so the bend eases in and out.
    const raw = THREE.MathUtils.clamp((r.value - r.prev) / dt / 1.4, -1, 1)
    r.prev = r.value
    easing.damp(r, 'vel', raw, 0.18, dt)
    heroStore.velocity = r.vel

    // 3. Which project is featured: hovered wins, else the card nearest centre.
    const centred = (((Math.round(-r.value / step) % slots) + slots) % slots)
    const featuredSlot = heroStore.hovered ?? centred
    heroStore.setActive(featuredSlot % projects.length)

    // 4. Ease the shared accent toward the featured project's color.
    targetAccent.set(projects[heroStore.active].accent)
    heroStore.accent.lerp(targetAccent, 1 - Math.exp(-dt * 3.5))

    // 5. Per-card uniforms.
    const t = state.clock.elapsedTime
    for (let i = 0; i < slots; i++) {
      const u = materials[i].uniforms
      const a = Math.abs(wrap(i * step + r.value))
      const h = hover.current
      h[i] = THREE.MathUtils.damp(h[i], heroStore.hovered === i ? 1 : 0, 9, dt)
      u.uHover.value = h[i]
      u.uActive.value = 1 - smooth(0, step * 1.1, a)
      u.uPixel.value = smooth(step * 2.2, step * 3.8, a)
      u.uVelocity.value = r.vel
      u.uTime.value = t
      // Cards past ~85 degrees are turning edge-on or behind the ring: fade them out.
      u.uOpacity.value = 1 - smooth(1.25, 1.55, a)
    }
  })

  return (
    <group ref={group} position={[0, 0, -radius]}>
      {materials.map((material, i) => {
        const theta = i * step
        const project = projects[i % projects.length]
        return (
          <mesh
            key={i}
            geometry={geometry}
            material={material}
            position={[radius * Math.sin(theta), 0, radius * Math.cos(theta)]}
            rotation={[0, theta, 0]}
            onPointerOver={(e) => {
              e.stopPropagation()
              heroStore.hovered = i
              document.body.style.cursor = project.href ? 'pointer' : 'default'
            }}
            onPointerOut={() => {
              if (heroStore.hovered === i) heroStore.hovered = null
              document.body.style.cursor = ''
            }}
            onClick={() => project.href && window.open(project.href, '_self')}
          />
        )
      })}
    </group>
  )
}

export function ringRadius(config: RingConfig) {
  return (config.slots * (config.cardSize[0] + config.gap)) / TAU
}
