// Ankita's own bag, built, for when there's no photo of it (models/PhotoCutout
// takes over when there is): a denim patchwork jhola (upcycled, sustainable), built from
// a parametric surface so it can actually open. A soft, slouchy body with
// rounded bottom corners and a scooped mouth; one wide strap rising from both
// side seams to meet overhead; cream cotton canvas inside; raw, frayed patches
// outside. The mouth goes from a pinched slit to a wide oval, the strap leans
// back out of the way, and the fabric ripples when it lands.
//
// The director mutates `rig` (open 0..1, wobble, strap kicks); this component
// only reads it each frame and rebuilds the ~1.8k-vertex shell while it changes.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { canvasWeaveTexture, patchworkTextures } from '../textures'

export const TOTE_H = 1.18
const U = 72
const V = 24

export type ToteRig = { open: number; wobble: number; kick: number }

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const spow = (x: number, p: number) => Math.sign(x) * Math.abs(x) ** p

/** Half-width and half-depth of the bag at height v (0 bottom, 1 rim). */
function section(v: number, open: number) {
  // rounded bottom corners, a slight belly in the middle
  const w = 0.86 * (0.82 + 0.18 * smooth(0, 0.24, v)) * (1 + 0.04 * Math.sin(v * Math.PI))
  const top = 0.05 + 0.36 * open
  const d = (0.2 + (top - 0.2) * smooth(0.3, 1, v)) * (0.7 + 0.3 * smooth(0, 0.2, v))
  return { w, d }
}

function writeShell(pos: Float32Array, open: number, wobble: number, time: number) {
  let k = 0
  for (let j = 0; j <= V; j++) {
    const v = j / V
    const { w, d } = section(v, open)
    for (let i = 0; i <= U; i++) {
      const u = i / U
      const a = u * Math.PI * 2
      const c = Math.cos(a)
      const s = Math.sin(a)
      // soft cloth: rounded faces meeting at sewn side seams
      let x = w * spow(c, 0.62)
      let z = d * spow(s, 0.75)
      // slouchy folds (fewer once it's pulled open), plus the landing ripple
      const fold = (0.014 * Math.sin(u * 30 + v * 5) + 0.008 * Math.sin(u * 71 - v * 9)) * (0.4 + 0.6 * smooth(0.45, 1, v)) * (1 - open * 0.5)
      const ripple = wobble * 0.05 * Math.sin(v * Math.PI) * Math.sin(time * 22 + u * 12)
      const len = Math.hypot(x, z) || 1
      x += (x / len) * (fold + ripple)
      z += (z / len) * (fold + ripple)
      // the mouth scoops down between the seams; an open rim sags a little more
      const scoop = (0.11 + 0.05 * open) * (1 - c * c) * smooth(0.7, 1, v)
      const y = v * TOTE_H - scoop
      pos[k++] = x
      pos[k++] = y
      pos[k++] = z
    }
  }
}

function makeShell() {
  const g = new THREE.BufferGeometry()
  const pos = new Float32Array((U + 1) * (V + 1) * 3)
  const uv = new Float32Array((U + 1) * (V + 1) * 2)
  const idx: number[] = []
  for (let j = 0; j <= V; j++)
    for (let i = 0; i <= U; i++) {
      const n = j * (U + 1) + i
      uv[n * 2] = i / U
      uv[n * 2 + 1] = j / V
      if (i < U && j < V) {
        const a = n
        const b = n + 1
        const d = n + U + 1
        const c = d + 1
        idx.push(a, d, b, b, d, c)
      }
    }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(idx)
  writeShell(pos, 0, 0, 0)
  g.computeVertexNormals()
  return g
}

function makeBase() {
  const { w, d } = section(0, 0)
  const pts: number[] = [0, 0, 0]
  const uvs: number[] = [0.5, 0.5]
  for (let i = 0; i <= U; i++) {
    const a = (i / U) * Math.PI * 2
    const x = w * spow(Math.cos(a), 0.62)
    const z = d * spow(Math.sin(a), 0.75)
    pts.push(x, 0.002, z)
    uvs.push(0.5 + x * 0.5, 0.5 + z * 0.5)
  }
  const idx: number[] = []
  for (let i = 1; i <= U; i++) idx.push(0, i, i + 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * The strap: one wide, flat band from the left side seam, up and over, down to
 * the right one. Wide where it's sewn to the bag, narrow over the shoulder. Its
 * outer edge carries on the line of the side seam; it widens inward. Built in
 * the strap group's space, whose origin is the middle of the rim.
 */
function makeStrap() {
  const top = 1.02
  const curve = new THREE.CatmullRomCurve3(
    [
      [-0.84, -0.14],
      [-0.8, 0.22],
      [-0.62, 0.62],
      [-0.3, top - 0.05],
      [0, top],
      [0.3, top - 0.05],
      [0.62, 0.62],
      [0.8, 0.22],
      [0.84, -0.14],
    ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'centripetal',
  )
  const N = 96
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t)
    const inward = new THREE.Vector3(tan.y, -tan.x, 0)
    const width = 0.11 + 0.22 * Math.abs(2 * t - 1) ** 3
    // a soft twist of the cloth along the strap
    const bow = 0.02 * Math.sin(t * Math.PI * 3)
    const q = p.clone().addScaledVector(inward, width)
    pos.push(p.x, p.y, bow, q.x, q.y, bow - 0.01)
    uv.push(0, t, 1, t)
    if (i < N) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export function Tote({ rig }: { rig: ToteRig }) {
  const parts = useMemo(() => {
    const body = patchworkTextures({ w: 1536, h: 640, cols: 18, rows: 6, seed: 11 })
    const strap = patchworkTextures({ w: 256, h: 1024, cols: 2, rows: 11, seed: 23 })
    const weave = canvasWeaveTexture()
    const strapWeave = weave.clone()
    strapWeave.repeat.set(1, 8)
    strapWeave.needsUpdate = true
    return {
      shell: makeShell(),
      base: makeBase(),
      strap: makeStrap(),
      denim: new THREE.MeshStandardMaterial({ map: body.map, bumpMap: body.bump, bumpScale: 2.2, roughness: 0.95, side: THREE.FrontSide }),
      lining: new THREE.MeshStandardMaterial({ map: weave, roughness: 1, side: THREE.BackSide }),
      baseMat: new THREE.MeshStandardMaterial({ map: body.map, roughness: 0.95, side: THREE.DoubleSide, color: '#b9c7d8' }),
      strapFront: new THREE.MeshStandardMaterial({ map: strap.map, bumpMap: strap.bump, bumpScale: 2, roughness: 0.95, side: THREE.FrontSide }),
      strapBack: new THREE.MeshStandardMaterial({ map: strapWeave, roughness: 1, side: THREE.BackSide }),
      textures: [body.map, body.bump, strap.map, strap.bump, weave, strapWeave],
    }
  }, [])

  useEffect(
    () => () => {
      parts.shell.dispose()
      parts.base.dispose()
      parts.strap.dispose()
      ;[parts.denim, parts.lining, parts.baseMat, parts.strapFront, parts.strapBack].forEach((m) => m.dispose())
      parts.textures.forEach((t) => t.dispose())
    },
    [parts],
  )

  const strap = useRef<THREE.Group>(null)
  const last = useRef({ open: -1, wobble: -1 })
  const sway = useRef({ a: 0, v: 0 })

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    rig.wobble *= Math.exp(-dt * 3.2)
    if (rig.wobble < 0.002) rig.wobble = 0
    const changed = Math.abs(rig.open - last.current.open) > 0.0005 || rig.wobble > 0 || last.current.wobble > 0
    if (changed) {
      const attr = parts.shell.getAttribute('position') as THREE.BufferAttribute
      writeShell(attr.array as Float32Array, rig.open, rig.wobble, t)
      attr.needsUpdate = true
      parts.shell.computeVertexNormals()
      parts.shell.computeBoundingSphere()
      last.current.open = rig.open
      last.current.wobble = rig.wobble
    }
    // the strap: a damped spring, kicked by landings, falling back as the mouth opens
    if (rig.kick) {
      sway.current.v += rig.kick
      rig.kick = 0
    }
    const s = sway.current
    s.v += (-s.a * 60 - s.v * 5.5) * dt
    s.a += s.v * dt
    if (strap.current) strap.current.rotation.x = -rig.open * 0.95 + s.a * 0.7
  })

  return (
    <group>
      <mesh geometry={parts.shell} material={parts.denim} />
      <mesh geometry={parts.shell} material={parts.lining} />
      <mesh geometry={parts.base} material={parts.baseMat} />
      <group ref={strap} position={[0, TOTE_H - 0.02, 0]}>
        <mesh geometry={parts.strap} material={parts.strapFront} />
        <mesh geometry={parts.strap} material={parts.strapBack} />
      </group>
    </group>
  )
}
