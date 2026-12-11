// The 3D half of "What's in Ankita's bag?" (lazy-loaded with its section).
//
// Who moves what, so two systems never fight over one object:
//   Rapier   the tote's rigid body: the drop, the bounces, the settle
//   GSAP     everything directed: the camera lean-in, the tote's mouth opening,
//            the squash on landing (a child group of the body), the objects'
//            3D flight paths out of and back into the bag, focus and recede
//   per-frame drag yaw, hover lift and spin, cursor tilt, fall stretch
//   drei     Float (idle bob), ContactShadows, the Lightformer environment
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Lightformer, PerformanceMonitor } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'
import { BAG_ITEMS, type BagItemId } from './bagItems'
import { bag, bagCommands, useBagField } from './bagStore'
import { Confetti } from './Confetti'
import { Fit, MODELS } from './models/objects'
import { BAG_PHOTOS, CUTOUT_LAYER, PHOTO_SHAPE, PhotoCutout } from './models/PhotoCutout'
import { TOTE_H, type ToteRig } from './models/Tote'
import { drag, type BagHandle, type Layout } from './sceneShared'
import { glowTexture } from './textures'

const BagPhysics = lazy(() => import('./BagPhysics'))

const FOV = 32
const DEG = Math.PI / 180
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// a little extra tilt per object so each shows its best side
const TILT: Partial<Record<BagItemId, [number, number, number]>> = {
  book: [0.05, 0.25, 0],
  passport: [0.1, -0.2, 0.08],
  headphones: [0.1, 0, 0],
  camera: [0.15, -0.25, 0],
  bottle: [0.05, 0, -0.1],
  lunchbox: [0.15, 0, 0],
}

function useLayout(): Layout {
  const size = useThree((s) => s.size)
  return useMemo(() => {
    const aspect = size.width / Math.max(1, size.height)
    const portrait = aspect < 0.95
    const tan = Math.tan((FOV / 2) * DEG)
    // the orbit widens with the screen: tall on a phone, wide on a laptop
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
    const rx = clamp(1.3 + (aspect - 0.46) * 3.4, 1.3, 3.1)
    const ry = clamp(2.5 - (aspect - 0.46) * 1.9, 1.62, 2.5)
    const cy = 1.42 + (ry - 1.62) * 0.6
    const itemSize = clamp(0.62 + (aspect - 0.46) * 0.25, 0.62, 0.76)
    const n = BAG_ITEMS.length
    // an orbit around the bag, open at the bottom where the bag stands; the
    // objects are spaced evenly along its length, not by angle
    const a0 = (portrait ? -40 : -30) * DEG
    const a1 = Math.PI - a0
    const samples: { a: number; len: number }[] = []
    let len = 0
    for (let k = 0, prev = null as THREE.Vector2 | null; k <= 400; k++) {
      const a = a0 + ((a1 - a0) * k) / 400
      const p = new THREE.Vector2(rx * Math.cos(a), ry * Math.sin(a))
      if (prev) len += p.distanceTo(prev)
      samples.push({ a, len })
      prev = p
    }
    const pad = itemSize * 0.62
    const homes = BAG_ITEMS.map((_, i) => {
      const want = (len * i) / (n - 1)
      const a = (samples.find((q) => q.len >= want) ?? samples[samples.length - 1]).a
      const x = rx * Math.cos(a)
      const y = cy + ry * Math.sin(a)
      // keep the low ones clear of the tote's sides
      const clearX = y < TOTE_H + 0.7 ? Math.max(Math.abs(x), 0.86 + pad + 0.1) * Math.sign(x || 1) : x
      return new THREE.Vector3(clearX, y, i % 2 ? -0.35 : 0.3)
    })
    const rots = BAG_ITEMS.map((it, i) => {
      const t = TILT[it.id] ?? [0, 0, 0]
      const side = homes[i].x > 0 ? -1 : 1
      return new THREE.Euler(0.08 + t[0], side * 0.28 + t[1], (i % 3) * 0.06 - 0.06 + t[2])
    })
    // fit everything between the heading (top) and the chips (bottom)
    const side = size.width >= 768
    const top = portrait ? 0.26 : 0.21
    const bottom = side ? 0.15 : 0.2
    const usable = 1 - top - bottom
    const minY = Math.min(-0.05, ...homes.map((h) => h.y - pad))
    const maxY = Math.max(TOTE_H + 0.65, ...homes.map((h) => h.y + pad))
    const halfW = Math.max(...homes.map((h) => Math.abs(h.x))) + pad + 0.2
    const dist = Math.max(halfW / (tan * aspect), (maxY - minY) / (2 * tan * usable)) + 0.4
    const visH = 2 * tan * dist
    const centerY = (minY + maxY) / 2
    const lookY = centerY + (top + usable / 2 - 0.5) * visH
    const bz = 0.6
    // the panel sits on the right from 768px (as in ItemPanel), below that it's a
    // bottom sheet and the heading steps aside, so the object takes the top
    const focusDist = dist * 0.42
    const focusVisH = 2 * tan * focusDist
    const focusSize = Math.min((side ? 0.34 : 0.27) * focusVisH, (side ? 0.36 : 0.58) * focusVisH * aspect)
    return {
      portrait,
      dist,
      lookY,
      homes,
      rots,
      itemSize,
      bubblePos: [0, centerY + 0.1, bz] as [number, number, number],
      dropY: lookY + visH / 2 + 1.4,
      focusNdc: side ? new THREE.Vector2(-0.42, 0.04) : new THREE.Vector2(0, 0.54),
      focusDist,
      // about a third of the screen, never wider than the space beside the panel
      focusScale: focusSize / itemSize,
    }
  }, [size.width, size.height])
}

/* ------------------------------------------------------------------ objects */

const PHOTO_GROW = 1.3

function Item({ id, index, layout, reduced, register }: { id: BagItemId; index: number; layout: Layout; reduced: boolean; register: (id: BagItemId, g: THREE.Group | null) => void }) {
  const Model = MODELS[id]
  // her own photo, when there is one; the built model until then
  const photo = BAG_PHOTOS[id]
  const outer = useRef<THREE.Group>(null)
  const lift = useRef<THREE.Group>(null)
  const halo = useRef<THREE.SpriteMaterial>(null)
  const haloTex = useMemo(() => glowTexture(), [])
  useEffect(() => () => haloTex.dispose(), [haloTex])
  useEffect(() => {
    register(id, outer.current)
    return () => register(id, null)
  }, [id, register])

  useFrame((_, dt) => {
    const s = bag.get()
    const hot = s.hovered === id && !s.focused
    const g = lift.current!
    const k = 1 - Math.exp(-dt * 9)
    const scale = g.scale.x + ((hot ? 1.14 : 1) - g.scale.x) * k
    g.scale.setScalar(scale)
    if (hot && !reduced) g.rotation.y += dt * 1.9
    else {
      const goal = Math.round(g.rotation.y / (Math.PI * 2)) * Math.PI * 2
      g.rotation.y += (goal - g.rotation.y) * (1 - Math.exp(-dt * 3.5))
    }
    if (halo.current) halo.current.opacity += ((hot ? 0.85 : s.focused === id ? 0.55 : 0) - halo.current.opacity) * k
  })

  return (
    <group ref={outer} visible={false} scale={0.0001}>
      <Float enabled={!reduced} speed={1.1 + index * 0.08} rotationIntensity={0.35} floatIntensity={0.5} floatingRange={[-0.06, 0.06]}>
        <sprite scale={layout.itemSize * 2.2} position={[0, 0, -0.35]}>
          <spriteMaterial ref={halo} map={haloTex} transparent opacity={0} depthWrite={false} toneMapped={false} />
        </sprite>
        <group ref={lift}>
          {photo ? (
            <Suspense fallback={null}>
              {/* a flat photo reads smaller than a solid model of the same size */}
              <PhotoCutout photo={photo} shape={PHOTO_SHAPE[id]} height={(photo.h >= photo.w ? 1 : photo.h / photo.w) * layout.itemSize * PHOTO_GROW} />
            </Suspense>
          ) : (
            <Fit size={layout.itemSize}>
              <Model />
            </Fit>
          )}
        </group>
        {/* one cheap invisible sphere takes the pointer for the whole object */}
        <mesh
          visible={false}
          onPointerOver={(e) => {
            e.stopPropagation()
            const s = bag.get()
            if (s.stage !== 'settled' || s.focused) return
            bag.set({ hovered: id })
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            if (bag.get().hovered === id) bag.set({ hovered: null })
            document.body.style.cursor = ''
          }}
          onClick={(e) => {
            e.stopPropagation()
            if (drag.moved) return
            const s = bag.get()
            if (s.stage !== 'settled') return
            document.body.style.cursor = ''
            bag.focus(s.focused === id ? null : id)
          }}
        >
          <sphereGeometry args={[layout.itemSize * 0.62, 12, 8]} />
        </mesh>
      </Float>
    </group>
  )
}

/* ------------------------------------------------------------------ the scene */

function Scene({ reduced, lowPower }: { reduced: boolean; lowPower: boolean }) {
  const layout = useLayout()
  const { camera, gl, scene } = useThree()
  const stage = useBagField('stage')
  const focused = useBagField('focused')
  const items = useRef(new Map<BagItemId, THREE.Group>())
  const ring = useRef<THREE.Group>(null)
  const bagHandle = useRef<BagHandle | null>(null)
  const popBubble = useRef<(() => void) | null>(null)
  const rig = useRef<ToteRig>({ open: 0, wobble: 0, kick: 0 }).current
  const cam = useRef({ dist: layout.dist * 1.12, y: layout.lookY + layout.dist * 0.1, lookY: layout.lookY }).current
  const parallax = useRef(new THREE.Vector2()).current
  const [confettiAt, setConfettiAt] = useState<THREE.Vector3 | null>(null)
  const [dropping, setDropping] = useState(false)
  const [physicsOn, setPhysicsOn] = useState(false)
  // the physics chunk can arrive after the click; opening waits for the tote
  const [bagReady, setBagReady] = useState(false)
  const onBagReady = useCallback(() => setBagReady(true), [])
  const d = reduced ? 0 : 1

  const register = useCallback((id: BagItemId, g: THREE.Group | null) => {
    if (g) items.current.set(id, g)
    else items.current.delete(id)
  }, [])

  // photo cut-outs live on their own layer (kept out of the contact shadows)
  useEffect(() => {
    camera.layers.enable(CUTOUT_LAYER)
  }, [camera])

  // ---- camera: directed by GSAP (cam), with a little cursor parallax on top
  useFrame((state, dt) => {
    const k = 1 - Math.exp(-dt * 2.5)
    parallax.x += ((reduced ? 0 : state.pointer.x * 0.22) - parallax.x) * k
    parallax.y += ((reduced ? 0 : state.pointer.y * 0.12) - parallax.y) * k
    camera.position.set(parallax.x, cam.y + parallax.y, cam.dist)
    camera.lookAt(0, cam.lookY, 0)
    if (ring.current) ring.current.rotation.y += (drag.target - ring.current.rotation.y) * (1 - Math.exp(-dt * 5))
  })

  // a new screen shape (resize, rotate the phone): re-frame and re-seat
  useEffect(() => {
    const before = bag.get().stage
    const far = before === 'hidden' || before === 'idle' || before === 'dropping'
    gsap.killTweensOf(cam)
    cam.dist = layout.dist * (far ? 1.12 : 1)
    cam.y = layout.lookY + layout.dist * 0.1
    cam.lookY = layout.lookY
  }, [layout, cam])

  // ---- warm up every shader once, before anything needs it, so the first
  // emergence never hitches (hidden things are drawn at ~zero scale meanwhile)
  useEffect(() => {
    let live = true
    const id = window.setTimeout(async () => {
      const hidden: THREE.Object3D[] = []
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o)
          o.visible = true
        }
      })
      try {
        await gl.compileAsync(scene, camera)
      } catch {
        /* compiling on first use instead is fine */
      }
      if (!live) return
      hidden.forEach((o) => {
        // only re-hide what nobody has shown in the meantime
        if (o.userData.shown !== true) o.visible = false
      })
    }, 400)
    return () => {
      live = false
      window.clearTimeout(id)
    }
  }, [gl, scene, camera])

  const show = (g: THREE.Object3D, on: boolean) => {
    g.visible = on
    g.userData.shown = on
  }

  // ---- stage 03: lean in, open the tote, and send everything flying out
  const emerge = useCallback(
    (id: BagItemId, i: number) => {
      const g = items.current.get(id)!
      const home = layout.homes[i]
      const rot = layout.rots[i]
      const mouth = ring.current!.worldToLocal(new THREE.Vector3(0, TOTE_H * 0.8, 0))
      const apex = new THREE.Vector3(home.x * 0.42, Math.max(home.y, TOTE_H) + 0.95, home.z + 0.7)
      const curve = new THREE.CatmullRomCurve3([mouth, mouth.clone().add(new THREE.Vector3(0, 0.75, 0.1)), apex, home.clone()], false, 'centripetal')
      const spin = (i % 2 ? 1 : -1) * Math.PI * 2
      const p = { t: 0 }
      return gsap
        .timeline()
        .call(() => show(g, true))
        .to(p, {
          t: 1,
          duration: 1.35 * d,
          ease: 'power3.out',
          onUpdate: () => {
            const t = p.t
            curve.getPoint(t, g.position)
            g.scale.setScalar(0.12 + 0.88 * Math.min(1, t * 1.5))
            g.rotation.set(lerp(rot.x + 1.3, rot.x, t), lerp(rot.y + spin, rot.y, t), lerp(rot.z - 0.9, rot.z, t))
          },
        })
    },
    [layout, d],
  )

  const runOpen = useCallback(() => {
    const h = bagHandle.current!
    const tl = gsap.timeline({ onComplete: () => bag.set({ stage: 'settled' }) })
    tl.to(cam, { dist: layout.dist, y: layout.lookY + layout.dist * 0.1, lookY: layout.lookY, duration: 1.5 * d, ease: 'power2.inOut' }, 0)
    // the bag turns to face the visitor (it landed at whatever angle it spun to)
    tl.to(h.face.rotation, { y: -h.yaw(), duration: 0.9 * d, ease: 'power2.inOut' }, 0)
    tl.to(rig, { open: 1, duration: 1.1 * d, ease: 'back.out(1.7)', onStart: () => ((rig.kick += 1.4), (rig.wobble = Math.max(rig.wobble, 0.3))) }, 0.35 * d)
    BAG_ITEMS.forEach((it, i) => tl.add(emerge(it.id, i), (1.05 + i * 0.13) * d))
    return tl
  }, [cam, layout, d, rig, emerge])

  // ---- "Pack my bag again": everything flies home, the tote closes and hops
  const runPack = useCallback(() => {
    bag.set({ stage: 'packing', focused: null, hovered: null })
    drag.target = 0
    const tl = gsap.timeline({ onComplete: () => bag.set({ stage: 'packed' }) })
    const n = BAG_ITEMS.length
    BAG_ITEMS.forEach((it, i) => {
      const g = items.current.get(it.id)!
      gsap.killTweensOf([g.position, g.scale, g.rotation])
      const from = g.position.clone()
      const s0 = g.scale.x
      const r0 = g.rotation.clone()
      const mouth = new THREE.Vector3(0, TOTE_H * 0.75, 0)
      const curve = new THREE.CatmullRomCurve3([from, new THREE.Vector3(from.x * 0.4, Math.max(from.y, TOTE_H) + 0.8, 0.5), mouth.clone().add(new THREE.Vector3(0, 0.7, 0)), mouth], false, 'centripetal')
      const p = { t: 0 }
      tl.to(
        p,
        {
          t: 1,
          duration: 0.95 * d,
          ease: 'power2.in',
          onUpdate: () => {
            const t = p.t
            curve.getPoint(t, g.position)
            g.scale.setScalar(lerp(s0, 0.1, t * t))
            g.rotation.set(lerp(r0.x, r0.x - 1.2, t), lerp(r0.y, r0.y + Math.PI * 2, t), r0.z)
          },
          onComplete: () => show(g, false),
        },
        (n - 1 - i) * 0.08 * d,
      )
    })
    tl.to(rig, { open: 0, duration: 0.75 * d, ease: 'power2.inOut' }, '>-0.25')
    const s = bagHandle.current!.squash.scale
    tl.to(s, { x: 1.08, y: 0.9, z: 1.08, duration: 0.12 * d, ease: 'power2.out', onStart: () => void (rig.kick += 1.2) }, '>-0.1')
    tl.to(s, { x: 1, y: 1, z: 1, duration: 0.8 * d, ease: 'elastic.out(1.2, 0.35)' })
  }, [d, rig])

  // stage changes owned by the scene
  useEffect(() => {
    // (re-checked live: a finished timeline may already have moved the stage on)
    if (stage === 'opening' && bag.get().stage === 'opening' && bagReady) {
      const tl = runOpen()
      return () => {
        tl.progress(1)
      }
    }
  }, [stage, runOpen, bagReady])

  // ---- stage 04: bring one object to the camera, let the rest recede
  useEffect(() => {
    if (stage !== 'settled') return
    const focusTarget = () => {
      const dir = new THREE.Vector3(layout.focusNdc.x, layout.focusNdc.y, 0.5).unproject(camera).sub(camera.position).normalize()
      return ring.current!.worldToLocal(camera.position.clone().addScaledVector(dir, layout.focusDist))
    }
    BAG_ITEMS.forEach((it, i) => {
      const g = items.current.get(it.id)
      if (!g) return
      const home = layout.homes[i]
      const rot = layout.rots[i]
      gsap.killTweensOf([g.position, g.scale, g.rotation])
      const ease = 'power3.inOut'
      if (!focused) {
        gsap.to(g.position, { x: home.x, y: home.y, z: home.z, duration: 0.9 * d, ease })
        gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: 0.9 * d, ease })
        gsap.to(g.rotation, { x: rot.x, y: rot.y, z: rot.z, duration: 0.9 * d, ease })
      } else if (it.id === focused) {
        const p = focusTarget()
        const fs = layout.focusScale
        gsap.to(g.position, { x: p.x, y: p.y, z: p.z, duration: 1.05 * d, ease })
        gsap.to(g.scale, { x: fs, y: fs, z: fs, duration: 1.05 * d, ease })
        // face the camera, with one slow turn on the way in
        gsap.to(g.rotation, { x: 0.12, y: -ring.current!.rotation.y + (rot.y > 0 ? -1 : 1) * 0.35 + Math.PI * 2 * Math.sign(rot.y || 1), z: 0, duration: 1.2 * d, ease })
      } else {
        gsap.to(g.position, { x: home.x * 1.1, y: home.y + (home.y > 1.3 ? 0.2 : -0.1), z: home.z - 1.5, duration: 0.9 * d, ease })
        gsap.to(g.scale, { x: 0.72, y: 0.72, z: 0.72, duration: 0.9 * d, ease })
      }
    })
  }, [focused, stage, layout, camera, d])

  // ---- requests from the DOM (her photo, reset, unpack)
  useEffect(
    () =>
      bagCommands.on((c) => {
        const s = bag.get().stage
        if (c === 'open' && s === 'idle') popBubble.current?.()
        if (c === 'pack' && s === 'settled') runPack()
        if (c === 'unpack' && s === 'packed') bag.set({ stage: 'opening' })
      }),
    [runPack],
  )

  // ---- stage 02: the pop, then the drop
  const onPop = useCallback(
    (at: THREE.Vector3) => {
      if (!reduced) setConfettiAt(at)
      window.setTimeout(
        () => {
          setDropping(true)
          if (reduced) {
            bag.set({ stage: 'opening' })
          } else {
            setPhysicsOn(true)
            bag.set({ stage: 'dropping' })
          }
        },
        reduced ? 0 : 220,
      )
    },
    [reduced],
  )

  // ---- stage 01 lives in the DOM (her photo); clicking it pops confetti here
  useEffect(() => {
    popBubble.current = () => onPop(new THREE.Vector3(...layout.bubblePos))
  }, [onPop, layout])

  const onSettled = useCallback(() => {
    setPhysicsOn(false)
    bag.set({ stage: 'opening' })
  }, [])

  return (
    <>
      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#fffbe8', '#9fd8d2', 0.7]} />
      <directionalLight position={[3, 6, 5]} intensity={1.7} color="#fff4dc" />
      <directionalLight position={[-4, 3, -2]} intensity={0.5} color="#9fe3de" />
      <Environment resolution={lowPower ? 64 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color="#fffbe8" position={[0, 5, 4]} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#9fe3de" position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#f7e34b" position={[6, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[7, 2, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 1, -7]} scale={4} />
      </Environment>

      {confettiAt && <Confetti at={confettiAt} onDone={() => setConfettiAt(null)} />}

      <Suspense fallback={null}>
        <BagPhysics running={physicsOn} layout={layout} rig={rig} handle={bagHandle} ring={ring} dropping={dropping} reduced={reduced} onSettled={onSettled} onReady={onBagReady} />
      </Suspense>

      <group ref={ring}>
        {BAG_ITEMS.map((it, i) => (
          <Item key={it.id} id={it.id} index={i} layout={layout} reduced={reduced} register={register} />
        ))}
      </group>

      <ContactShadows position={[0, 0.001, 0]} scale={12} blur={2.6} far={3} opacity={0.42} resolution={lowPower ? 256 : 512} color="#0d4f4c" />
    </>
  )
}

function RingDrag() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    let down = false
    let x0 = 0
    let start = 0
    const onDown = (e: PointerEvent) => {
      down = true
      x0 = e.clientX
      start = drag.target
      drag.moved = false
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - x0
      if (Math.abs(dx) > 6) drag.moved = true
      const s = bag.get()
      if (s.stage !== 'settled' || s.focused) return
      drag.target = Math.max(-0.75, Math.min(0.75, start + dx * 0.005))
    }
    const onUp = () => {
      down = false
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [gl])
  return null
}

export default function BagScene({ active, reduced, lowPower }: { active: boolean; reduced: boolean; lowPower: boolean }) {
  const maxDpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2)
  const [dpr, setDpr] = useState(maxDpr)
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [0, 2, 10] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      // vertical swipes keep scrolling the page; sideways drags turn the bag
      style={{ touchAction: 'pan-y' }}
      // neutral tone mapping keeps the lemon lemon (ACES turns it olive)
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping
        gl.toneMappingExposure = 1.05
      }}
      onPointerMissed={() => {
        if (!drag.moved && bag.get().focused) bag.focus(null)
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} />
      <RingDrag />
      <Scene reduced={reduced} lowPower={lowPower} />
    </Canvas>
  )
}
