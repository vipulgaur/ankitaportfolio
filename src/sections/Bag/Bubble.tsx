// Stage 01: a big, puffy lemon speech bubble asking "Wanna know more about
// Ankita?". It floats, leans toward the cursor, wobbles elastically on hover,
// squashes when pressed, and pops into confetti when clicked.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import { fontsReady, glowTexture, rng, wordsTexture } from './textures'

const LINES = ['Wanna know more', 'about Ankita?']
const textTex = () => wordsTexture(LINES, { w: 1024, h: 512, font: 'display', size: 128, color: '#1d1b17', lineHeight: 1.04 })

function bubbleGeometry() {
  // an organic rounded body with a tail at the bottom left
  const pts: THREE.Vector2[] = []
  const N = 120
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2
    const c = Math.cos(a)
    const s = Math.sin(a)
    const wob = 1 + 0.025 * Math.sin(a * 3 + 0.6) + 0.018 * Math.sin(a * 5 + 2)
    let x = 1.32 * Math.sign(c) * Math.abs(c) ** 0.62 * wob
    let y = 0.74 * Math.sign(s) * Math.abs(s) ** 0.62 * wob
    // the tail: pull a stretch of the bottom-left outline out into a point
    const d = Math.atan2(Math.sin(a + 2.05), Math.cos(a + 2.05))
    const pull = Math.exp(-(d * d) / 0.03) ** 1.4
    x += -0.3 * pull
    y += -0.46 * pull
    pts.push(new THREE.Vector2(x, y))
  }
  const shape = new THREE.Shape(pts)
  const g = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.15, bevelSegments: 10, curveSegments: 4 })
  g.center()
  return g
}

export function Bubble({
  position,
  scale,
  visible,
  reduced,
  onPop,
  trigger,
}: {
  position: [number, number, number]
  scale: number
  visible: boolean
  reduced: boolean
  onPop: (world: THREE.Vector3) => void
  /** Lets the keyboard button outside the canvas pop it too. */
  trigger: React.RefObject<(() => void) | null>
}) {
  const parts = useMemo(
    () => ({
      geo: bubbleGeometry(),
      mat: new THREE.MeshPhysicalMaterial({ color: '#f7e34b', roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0.4, sheenColor: new THREE.Color('#fff7c2') }),
      text: new THREE.MeshBasicMaterial({ map: textTex(), transparent: true, toneMapped: false }),
      plane: new THREE.PlaneGeometry(2.24, 1.12),
    }),
    [],
  )
  useEffect(() => {
    let live = true
    fontsReady().then(() => {
      if (!live) return
      parts.text.map?.dispose()
      parts.text.map = textTex()
      parts.text.needsUpdate = true
    })
    return () => {
      live = false
      parts.geo.dispose()
      parts.mat.dispose()
      parts.text.map?.dispose()
      parts.text.dispose()
      parts.plane.dispose()
    }
  }, [parts])

  const outer = useRef<THREE.Group>(null) // entrance and pop (GSAP)
  const tilt = useRef<THREE.Group>(null) // leans toward the cursor (per frame)
  const springy = useRef<THREE.Group>(null) // hover and press (GSAP)
  const popped = useRef(false)

  // scroll-in: rise and swell with an elastic overshoot
  useEffect(() => {
    const o = outer.current!
    if (!visible) {
      o.visible = false
      return
    }
    popped.current = false
    o.visible = true
    o.userData.shown = true
    if (reduced) {
      o.scale.setScalar(scale)
      return
    }
    gsap.fromTo(o.scale, { x: 0.001, y: 0.001, z: 0.001 }, { x: scale, y: scale, z: scale, duration: 1.4, ease: 'elastic.out(1, 0.55)' })
    gsap.fromTo(o.position, { y: position[1] - 0.8 }, { y: position[1], duration: 1.1, ease: 'power3.out' })
    return () => {
      gsap.killTweensOf([o.scale, o.position])
    }
    // position/scale are read once per entrance; layout changes are handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reduced])

  useEffect(() => {
    const o = outer.current!
    if (!visible || popped.current || gsap.isTweening(o.scale)) return
    o.scale.setScalar(scale)
    o.position.set(...position)
  }, [scale, position, visible])

  useFrame((state, dt) => {
    const t = tilt.current
    if (!t || reduced) return
    const k = 1 - Math.exp(-dt * 4)
    t.rotation.y += (state.pointer.x * 0.38 - t.rotation.y) * k
    t.rotation.x += (-state.pointer.y * 0.22 - t.rotation.x) * k
  })

  const spring = (s: number, sy = s, d = 0.9) =>
    springy.current && gsap.to(springy.current.scale, { x: s, y: sy, z: s, duration: d, ease: 'elastic.out(1.1, 0.35)', overwrite: true })

  const pop = () => {
    if (popped.current || !visible) return
    popped.current = true
    document.body.style.cursor = ''
    const o = outer.current!
    const world = o.getWorldPosition(new THREE.Vector3())
    if (reduced) {
      o.visible = false
      onPop(world)
      return
    }
    gsap
      .timeline()
      .to(o.scale, { x: scale * 1.22, y: scale * 1.22, z: scale * 1.22, duration: 0.11, ease: 'power2.out' })
      .call(() => onPop(world))
      .to(o.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.09, ease: 'power2.in' })
      .set(o, { visible: false })
  }
  useEffect(() => {
    trigger.current = pop
  })

  return (
    <group ref={outer} position={position} scale={0.0001} visible={false}>
      <Float enabled={!reduced} speed={1.5} rotationIntensity={0.25} floatIntensity={0.5} floatingRange={[-0.08, 0.08]}>
        <group ref={tilt}>
          <group
            ref={springy}
            onPointerOver={(e) => {
              e.stopPropagation()
              if (popped.current) return
              document.body.style.cursor = 'pointer'
              if (!reduced) spring(1.07)
            }}
            onPointerOut={() => {
              document.body.style.cursor = ''
              if (!reduced && !popped.current) spring(1)
            }}
            onPointerDown={(e) => {
              e.stopPropagation()
              if (!reduced && !popped.current) spring(1.1, 0.9, 0.25)
            }}
            onClick={(e) => {
              e.stopPropagation()
              pop()
            }}
          >
            <mesh geometry={parts.geo} material={parts.mat} />
            <mesh geometry={parts.plane} material={parts.text} position={[0, 0.03, 0.29]} />
          </group>
        </group>
      </Float>
    </group>
  )
}

/** The pop: a flash and a burst of lemon, aqua and cream confetti that falls away. */
export function Confetti({ at, onDone }: { at: THREE.Vector3; onDone: () => void }) {
  const N = 120
  const mesh = useRef<THREE.InstancedMesh>(null)
  const flash = useRef<THREE.Sprite>(null)
  const sim = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: N }, () => {
      const a = r() * Math.PI * 2
      const up = r() * 2 - 0.6
      const sp = 2.6 + r() * 3.4
      return {
        p: new THREE.Vector3(at.x + (r() - 0.5) * 1.6, at.y + (r() - 0.5) * 0.8, at.z),
        v: new THREE.Vector3(Math.cos(a) * sp, up * sp * 0.8 + 2, Math.sin(a) * sp * 0.6),
        r: new THREE.Euler(r() * 6, r() * 6, r() * 6),
        w: new THREE.Vector3(r() * 14 - 7, r() * 14 - 7, r() * 14 - 7),
        s: 0.6 + r() * 0.8,
      }
    })
  }, [at])
  const tex = useMemo(() => glowTexture(), [])
  useEffect(() => () => tex.dispose(), [tex])

  useEffect(() => {
    const m = mesh.current!
    const palette = ['#f7e34b', '#3cc4bf', '#fbf7ea', '#0d6b68', '#ffd23f'].map((c) => new THREE.Color(c))
    for (let i = 0; i < N; i++) m.setColorAt(i, palette[i % palette.length])
    m.instanceColor!.needsUpdate = true
  }, [])

  const age = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    // ends on real time, even if frames are scarce (a background tab)
    age.current += dtRaw
    const life = age.current
    const m = mesh.current
    if (!m) return
    const fade = Math.max(0, 1 - Math.max(0, life - 0.7) / 0.9)
    sim.forEach((c, i) => {
      c.v.y -= 7.5 * dt
      c.v.multiplyScalar(1 - 1.6 * dt)
      c.p.addScaledVector(c.v, dt)
      c.r.x += c.w.x * dt
      c.r.y += c.w.y * dt
      c.r.z += c.w.z * dt
      dummy.position.copy(c.p)
      dummy.rotation.copy(c.r)
      dummy.scale.setScalar(c.s * fade)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    })
    m.instanceMatrix.needsUpdate = true
    if (flash.current) {
      const f = Math.min(1, life / 0.35)
      flash.current.scale.setScalar(1 + f * 4)
      ;(flash.current.material as THREE.SpriteMaterial).opacity = (1 - f) * 0.9
    }
    if (life > 1.7) onDone()
  })

  return (
    <group>
      <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
        <boxGeometry args={[0.09, 0.06, 0.012]} />
        <meshStandardMaterial roughness={0.5} side={THREE.DoubleSide} />
      </instancedMesh>
      <sprite ref={flash} position={at}>
        <spriteMaterial map={tex} transparent depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}
