// WebGL particles over the video (React Three Fiber), in stage px with an
// orthographic camera, so they share the hero's coordinate system:
//   - aqua dust trailing the yellow book (the name throw)
//   - golden 3D petals bursting from the tripod's flight, tumbling, then
//     drifting down forever and shying away from the cursor
//   - aqua sparkles circling the laptop as it flies and opens
// Every particle is a pure function of media time (and, after the video ends,
// of time since it ended), so seeking, skipping and replay are exact.
// Lazy-loaded; renders only while the hero is on screen.
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOOK_PATH, LAPTOP_PATH, STAGE_H, STAGE_W, TRIPOD_PATH, pathAt } from './heroCoordinates'
import { HERO_CUES, VIDEO } from './heroCues'

type Props = {
  timeRef: RefObject<number>
  /** Pointer in stage px, or null when outside. */
  pointerRef: RefObject<{ x: number; y: number } | null>
  lowPower: boolean
  active: boolean
  /** How much the 1920x1080 stage is scaled down on screen (before any scroll zoom). */
  stageScale: number
}

const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Media time, continuing past the end of the video so the idle drift never stops. */
function useStoryTime(timeRef: RefObject<number>) {
  const endedAt = useRef<number | null>(null)
  return (clock: number) => {
    const t = timeRef.current ?? 0
    if (t >= VIDEO.duration - 0.001) {
      if (endedAt.current === null) endedAt.current = clock
      return VIDEO.duration + (clock - endedAt.current)
    }
    endedAt.current = null
    return t
  }
}

const petalGeometry = (() => {
  const s = new THREE.Shape()
  s.moveTo(0, -0.5)
  s.bezierCurveTo(0.34, -0.25, 0.3, 0.3, 0, 0.5)
  s.bezierCurveTo(-0.3, 0.3, -0.34, -0.25, 0, -0.5)
  return new THREE.ShapeGeometry(s, 8)
})()

const dot = new THREE.CircleGeometry(1, 12)
const tmp = new THREE.Object3D()
const GOLDS = ['#f5b80a', '#f7c825', '#ffd84a', '#e99b0c', '#ffe27a'].map((c) => new THREE.Color(c))

function Petals({ count, timeRef, pointerRef }: { count: number } & Pick<Props, 'timeRef' | 'pointerRef'>) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const story = useStoryTime(timeRef)
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const born = HERO_CUES.flowerThrow + 0.05 + rand(i) * 0.85
        const o = pathAt(TRIPOD_PATH, born)
        return {
          born,
          ox: o.x,
          oy: o.y,
          vx: (rand(i + 11) - 0.35) * 760,
          vy: -120 - rand(i + 23) * 420,
          size: 16 + rand(i + 5) * 22,
          spin: [rand(i + 3) * 6 - 3, rand(i + 7) * 6 - 3, rand(i + 9) * 4 - 2],
          sway: 18 + rand(i + 13) * 34,
          phase: rand(i + 17) * Math.PI * 2,
        }
      }),
    [count],
  )
  const push = useRef(new Float32Array(count * 2))

  useEffect(() => {
    // colours once
    const m = mesh.current
    if (!m) return
    seeds.forEach((_, i) => m.setColorAt(i, GOLDS[i % GOLDS.length]))
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }, [seeds])

  useFrame(({ clock }, delta) => {
    const m = mesh.current
    if (!m) return
    const t = story(clock.elapsedTime)
    const k = 1.5 // air drag
    const g = 70 // gravity: terminal fall ~47 px/s
    const p = pointerRef.current
    seeds.forEach((s, i) => {
      const dt = t - s.born
      if (dt <= 0) {
        tmp.scale.setScalar(0)
      } else {
        const e = (1 - Math.exp(-k * dt)) / k
        let x = s.ox + s.vx * e + Math.sin(dt * 1.3 + s.phase) * s.sway * Math.min(1, dt / 2)
        let y = s.oy + s.vy * e + (g / k) * (dt - e)
        // after falling out of frame, come back in from the top (endless gentle drift)
        y = ((y + 60) % (STAGE_H + 120)) - 60
        x = ((x % STAGE_W) + STAGE_W) % STAGE_W
        // shy away from the cursor
        const px = push.current
        if (p) {
          const dx = x - p.x
          const dy = y - p.y
          const d = Math.hypot(dx, dy)
          const f = Math.max(0, 1 - d / 160)
          px[i * 2] += ((dx / (d || 1)) * f * 90 - px[i * 2]) * Math.min(1, delta * 4)
          px[i * 2 + 1] += ((dy / (d || 1)) * f * 90 - px[i * 2 + 1]) * Math.min(1, delta * 4)
        } else {
          px[i * 2] *= 0.95
          px[i * 2 + 1] *= 0.95
        }
        x += px[i * 2]
        y += px[i * 2 + 1]
        tmp.position.set(x, -y, 0)
        tmp.rotation.set(s.spin[0] * dt + s.phase, s.spin[1] * dt, s.spin[2] * dt * 0.6 + s.phase)
        tmp.scale.setScalar(s.size * Math.min(1, dt * 5))
      }
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[petalGeometry, undefined, count]} frustumCulled={false}>
      <meshLambertMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function Sparks({ count, timeRef }: { count: number } & Pick<Props, 'timeRef'>) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const story = useStoryTime(timeRef)
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const book = i < count * 0.55
        return {
          book,
          born: book ? HERO_CUES.nameThrow + rand(i + 1) * 0.58 : HERO_CUES.laptopThrow + rand(i + 1) * 1.6,
          life: book ? 0.9 + rand(i + 2) * 0.9 : 1e9,
          vx: (rand(i + 3) - 0.5) * 140,
          vy: (rand(i + 4) - 0.6) * 140,
          r: 3 + rand(i + 5) * 5,
          orbit: 250 + rand(i + 6) * 140,
          speed: (0.25 + rand(i + 7) * 0.35) * (rand(i + 8) > 0.5 ? 1 : -1),
          phase: rand(i + 9) * Math.PI * 2,
        }
      }),
    [count],
  )
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const t = story(clock.elapsedTime)
    seeds.forEach((s, i) => {
      const dt = t - s.born
      if (dt <= 0 || dt > s.life) {
        tmp.scale.setScalar(0)
      } else if (s.book) {
        const o = pathAt(BOOK_PATH, s.born)
        const fade = 1 - dt / s.life
        tmp.position.set(o.x + s.vx * dt, -(o.y + s.vy * dt + 30 * dt * dt), 1)
        tmp.scale.setScalar(s.r * fade)
      } else {
        const c = pathAt(LAPTOP_PATH, Math.min(t, HERO_CUES.finalHold))
        const a = s.phase + t * s.speed
        const grow = Math.min(1, dt / 0.8)
        const tw = 0.55 + 0.45 * Math.sin(t * 3 + s.phase * 3)
        tmp.position.set(c.x + Math.cos(a) * s.orbit, -(c.y + Math.sin(a) * s.orbit * 0.62), 1)
        tmp.scale.setScalar(s.r * 0.7 * grow * tw)
      }
      tmp.rotation.set(0, 0, 0)
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={mesh} args={[dot, undefined, count]} frustumCulled={false}>
      <meshBasicMaterial color="#8ff0e8" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  )
}

export default function HeroScene3D({ timeRef, pointerRef, lowPower, active, stageScale }: Props) {
  // The canvas lives inside the stage, which the scroll dive scales up ~20x.
  // Measure it by layout size (offsetSize) so the drawing buffer never follows
  // that zoom (it used to grow past 26000 px wide), and fold the stage's own
  // on-screen scale into the pixel ratio so the buffer matches what is shown.
  const dpr = Math.max(0.25, Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5) * stageScale)
  return (
    <Canvas
      aria-hidden
      className="!pointer-events-none !absolute inset-0"
      frameloop={active ? 'always' : 'never'}
      resize={{ offsetSize: true, scroll: false }}
      dpr={dpr}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'low-power' }}
      orthographic
      camera={{ left: 0, right: STAGE_W, top: 0, bottom: -STAGE_H, near: -500, far: 500, position: [0, 0, 100], manual: true }}
    >
      <ambientLight intensity={1.6} />
      <directionalLight position={[0.4, 0.6, 1]} intensity={1.8} />
      <Petals count={lowPower ? 50 : 120} timeRef={timeRef} pointerRef={pointerRef} />
      <Sparks count={lowPower ? 50 : 110} timeRef={timeRef} />
    </Canvas>
  )
}
