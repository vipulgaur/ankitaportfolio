// The ring of cards, seen from outside and a little above, so it reads as a
// real arc: every card is bent onto the cylinder, rails trace the arc above
// and below, and beads mark each slot. Scroll turns the ring (damped on top of
// Lenis for a heavy glide). As the section arrives, the cards fly in from a
// scatter and settle into the arc one after another. Nothing here re-renders
// React per frame: everything is written straight into objects and uniforms.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import { easing } from 'maath'
import * as THREE from 'three'
import { heroStore } from '../store'
import type { HeroProject } from '../types'
import { createCardMaterial } from './cardMaterial'
import { SKY_HORIZON } from './Room'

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
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
/** How far the featured card steps out of the ring, in world units, and how much it grows. */
export const STEP_OUT = 0.4
export const FEATURED = 1.2
const MIST = new THREE.Color(SKY_HORIZON)
const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

export function ringRadius(config: RingConfig) {
  return (config.slots * (config.cardSize[0] + config.gap)) / TAU
}

/** A soft round shadow, drawn once, shared by every card. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64)
    grad.addColorStop(0, 'rgba(13,80,76,0.55)')
    grad.addColorStop(1, 'rgba(13,80,76,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])
}

/**
 * Rails that draw themselves outward from the front as the ring assembles.
 * `frontOnly` fades the far half out: the lower rail's far side only shows
 * through the gaps between cards, where it reads as a broken dashed line.
 */
function railMaterial(color: string, frontOnly = false) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      uReveal: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uFrontOnly: { value: frontOnly ? 1 : 0 },
    },
    vertexShader: /* glsl */ `
      varying float vAng;
      void main() {
        vAng = atan(position.x, position.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uReveal; uniform vec3 uColor; uniform float uFrontOnly; varying float vAng;
      void main() {
        float edge = uReveal * 3.14159;
        float a = abs(vAng);
        if (a > edge) discard;
        // the bright drawing head, gone once the rail has closed (it used to
        // stay parked at the back as a pale gap)
        float head = smoothstep(edge - 0.25, edge, a) * (1.0 - smoothstep(0.85, 1.0, uReveal));
        float alpha = 1.0 - uFrontOnly * smoothstep(1.5, 1.8, a);
        if (alpha <= 0.0) discard;
        gl_FragColor = vec4(mix(uColor, vec3(1.0), head * 0.6), alpha);
      }`,
  })
}

/** The cards' pictures, decoded away from the page's own thread (createImageBitmap),
 *  so sending them to the graphics card is a quick copy. Decoded on that send instead,
 *  as an <img> is, nine of them held the page up for over 150 ms, just as the visitor
 *  arrived at the desktop. They go up top row first, as they are (a bitmap can't be
 *  flipped on the way, and Safari ignores the option to flip it while decoding): the
 *  card shader reads them that way round. */
function useBitmapTextures(urls: string[]) {
  const bitmaps = useLoader(THREE.ImageBitmapLoader, urls) as ImageBitmap[]
  const textures = useMemo(
    () =>
      bitmaps.map((bitmap) => {
        const texture = new THREE.Texture(bitmap)
        texture.needsUpdate = true
        return texture
      }),
    [bitmaps],
  )
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures])
  return textures
}
/** Where a browser can't decode off the thread, the plain way. */
const useImageTextures = (urls: string[]) => useTexture(urls)
const useCardTextures = typeof createImageBitmap === 'function' ? useBitmapTextures : useImageTextures

export function Ring({ projects, config, floorY }: { projects: HeroProject[]; config: RingConfig; floorY: number }) {
  const { slots, cardSize, gap, scrollTurns, smoothing } = config
  const radius = (slots * (cardSize[0] + gap)) / TAU
  const step = TAU / slots

  const textures = useCardTextures(projects.map((p) => p.image))
  const gl = useThree((s) => s.gl)
  useMemo(() => {
    textures.forEach((t) => {
      // top row first, whichever way they were loaded (see useBitmapTextures)
      t.flipY = false
      t.colorSpace = THREE.SRGBColorSpace
      // cards are seen at a slant: without this their small print smears sideways
      t.anisotropy = gl.capabilities.getMaxAnisotropy()
    })
  }, [textures, gl])

  // Wide segments so the bend onto the cylinder is smooth.
  const geometry = useMemo(() => new THREE.PlaneGeometry(cardSize[0], cardSize[1], 64, 32), [cardSize])
  const materials = useMemo(
    () =>
      Array.from({ length: slots }, (_, i) =>
        createCardMaterial(textures[i % projects.length], cardSize, MIST, radius),
      ),
    [slots, textures, projects.length, cardSize, radius],
  )
  const shadowTex = useShadowTexture()
  const shadowMats = useMemo(
    () => Array.from({ length: slots }, () => new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 })),
    [slots, shadowTex],
  )
  const rails = useMemo(() => [railMaterial('#0d6b68'), railMaterial('#f5c518', true)], [])
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])
  useEffect(() => () => shadowMats.forEach((m) => m.dispose()), [shadowMats])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => rails.forEach((m) => m.dispose()), [rails])
  useEffect(() => () => shadowTex.dispose(), [shadowTex])

  // Where each card starts before it flies into the arc: a loose scatter.
  const scatter = useMemo(() => {
    const rnd = (i: number, k: number) => {
      const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
      return x - Math.floor(x)
    }
    return Array.from({ length: slots }, (_, i) => ({
      out: 2.5 + rnd(i, 1) * 5,
      up: -1.5 + rnd(i, 2) * 5,
      spin: new THREE.Euler((rnd(i, 3) - 0.5) * 1.6, (rnd(i, 4) - 0.5) * 2.4, (rnd(i, 5) - 0.5) * 1.6),
    }))
  }, [slots])

  const group = useRef<THREE.Group>(null!)
  const cards = useRef<(THREE.Mesh | null)[]>([])
  const shadows = useRef<(THREE.Mesh | null)[]>([])
  const beads = useRef<THREE.InstancedMesh>(null!)
  const rot = useRef({ value: 0, prev: 0, vel: 0 })
  const hover = useRef(new Float32Array(slots))
  const targetAccent = useMemo(() => new THREE.Color(), [])
  const tmp = useMemo(
    () => ({ q0: new THREE.Quaternion(), q1: new THREE.Quaternion(), p0: new THREE.Vector3(), p1: new THREE.Vector3(), m: new THREE.Matrix4(), s: new THREE.Vector3(), e: new THREE.Euler() }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const r = rot.current

    // 0. Assembly progress, damped so it never snaps.
    easing.damp(heroStore, 'build', heroStore.enter, 0.35, dt)
    const build = heroStore.build

    // 1. Scroll -> rotation, damped for weight.
    const target = -heroStore.progress * scrollTurns * TAU
    easing.damp(r, 'value', target, smoothing, dt)
    group.current.rotation.y = r.value

    // 2. Angular velocity, normalised and damped so the bend eases in and out.
    const raw = THREE.MathUtils.clamp((r.value - r.prev) / dt / 1.4, -1, 1)
    r.prev = r.value
    easing.damp(r, 'vel', raw, 0.18, dt)
    heroStore.velocity = r.vel

    // a resting mouse doesn't hold on to a card that is being turned away
    if (Math.abs(r.vel) > 0.04) heroStore.hovered = null

    // 3. Featured project: hovered wins, else the card nearest the front.
    const centred = ((Math.round(-r.value / step) % slots) + slots) % slots
    const featuredSlot = heroStore.hovered ?? centred
    heroStore.setActive(featuredSlot % projects.length)

    // 4. Ease the shared accent toward the featured project's colour.
    targetAccent.set(projects[heroStore.active].accent)
    heroStore.accent.lerp(targetAccent, 1 - Math.exp(-dt * 3.5))

    // 5. Rails draw out from the front; beads follow the ring.
    rails.forEach((m) => (m.uniforms.uReveal.value = smooth(0.15, 0.9, build)))

    // 6. Per card: assembly pose, then the arc uniforms.
    const t = state.clock.elapsedTime
    for (let i = 0; i < slots; i++) {
      const mesh = cards.current[i]
      if (!mesh) continue
      const theta = i * step
      const a = Math.abs(wrap(theta + r.value))

      // front cards land first, the far side follows
      const delay = (a / Math.PI) * 0.45
      const b = expoOut(clamp01((build - delay) / 0.5))
      const sc = scatter[i]

      // the card at the front steps out of the ring towards the visitor, at a size its
      // words can be read at; a hovered one leans out a little
      const h = hover.current
      h[i] = THREE.MathUtils.damp(h[i], heroStore.hovered === i ? 1 : 0, 9, dt)
      const active = (1 - smooth(0, step * 1.05, a)) * b
      const out = Math.max(active, h[i] * 0.4 * b)

      tmp.p1.set(radius * Math.sin(theta), 0, radius * Math.cos(theta))
      tmp.p0.copy(tmp.p1).multiplyScalar((radius + sc.out) / radius)
      tmp.p0.y = sc.up
      mesh.position.lerpVectors(tmp.p0, tmp.p1, b)
      mesh.position.x += Math.sin(theta) * STEP_OUT * out
      mesh.position.z += Math.cos(theta) * STEP_OUT * out
      tmp.q1.setFromEuler(tmp.e.set(0, theta, 0))
      tmp.q0.setFromEuler(tmp.e.set(sc.spin.x, theta + sc.spin.y, sc.spin.z))
      mesh.quaternion.slerpQuaternions(tmp.q0, tmp.q1, b)
      mesh.scale.setScalar((0.6 + 0.4 * b) * (1 + (FEATURED - 1) * out))

      const u = (mesh.material as THREE.ShaderMaterial).uniforms
      u.uFar.value = 0.45 * smooth(step * 2.3, step * 4.2, a)
      u.uVelocity.value = r.vel
      u.uTime.value = t
      u.uBuild.value = b
      const vis = 1 - smooth(1.3, 1.6, a)
      u.uOpacity.value = vis * smooth(0, 0.25, b)

      const sh = shadows.current[i]
      if (sh) {
        sh.position.set(tmp.p1.x * 1.0, floorY + 0.005, tmp.p1.z * 1.0)
        ;(sh.material as THREE.MeshBasicMaterial).opacity = vis * b * (0.45 + 0.25 * active)
      }
    }

    // beads ride the top rail, one per slot
    for (let i = 0; i < slots; i++) {
      const theta = i * step
      const a = Math.abs(wrap(theta + r.value))
      const s = 0.045 * smooth(0.3, 1, build) * (1 - smooth(1.3, 1.6, a))
      tmp.s.setScalar(Math.max(s, 0.0001))
      tmp.m.compose(tmp.p0.set(radius * Math.sin(theta + step / 2), cardSize[1] / 2 + 0.16, radius * Math.cos(theta + step / 2)), tmp.q0.identity(), tmp.s)
      beads.current.setMatrixAt(i, tmp.m)
    }
    beads.current.instanceMatrix.needsUpdate = true
  })

  const railY = cardSize[1] / 2 + 0.16
  return (
    <group position={[0, 0, -radius]}>
      {/* rails: fixed to the room, drawing out from the front */}
      {[railY, -railY].map((y, k) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={rails[k]}>
          <torusGeometry args={[radius + 0.02, 0.018, 12, 512]} />
        </mesh>
      ))}
      <group ref={group}>
        <instancedMesh ref={beads} args={[undefined, undefined, slots]}>
          <sphereGeometry args={[1, 12, 12]} />
          <meshBasicMaterial color="#f5c518" toneMapped={false} />
        </instancedMesh>
        {materials.map((material, i) => {
          const project = projects[i % projects.length]
          return (
            <group key={i}>
              <mesh
                ref={(m) => {
                  cards.current[i] = m
                }}
                geometry={geometry}
                material={material}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  heroStore.hovered = i
                  document.body.style.cursor = project.href || project.onOpen ? 'pointer' : 'default'
                }}
                onPointerMove={(e) => {
                  e.stopPropagation()
                  heroStore.hovered = i
                }}
                onPointerOut={() => {
                  if (heroStore.hovered === i) heroStore.hovered = null
                  document.body.style.cursor = ''
                }}
                onClick={() => {
                  if (project.onOpen) project.onOpen()
                  else if (project.href) window.open(project.href, '_blank', 'noopener,noreferrer')
                }}
              />
              <mesh
                ref={(m) => {
                  shadows.current[i] = m
                }}
                rotation={[-Math.PI / 2, 0, i * step]}
                material={shadowMats[i]}
              >
                <planeGeometry args={[cardSize[0] * 1.5, 0.9]} />
              </mesh>
            </group>
          )
        })}
      </group>
    </group>
  )
}
