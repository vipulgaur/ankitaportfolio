// Ankita's denim tote, built from a parametric surface so it can actually open:
// the mouth goes from a pinched slit to a wide oval, the rim sags, the handles
// flop outward, and the fabric ripples when it lands.
//
// The director mutates `rig` (open 0..1, wobble, handle kicks); this component
// only reads it each frame and rebuilds the ~1.6k-vertex shell while it changes.
import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { denimTextures, fontsReady, wordsTexture } from '../textures'

export const TOTE_H = 1.45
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
  const w = 0.74 + 0.12 * v
  const top = 0.05 + 0.39 * open
  const d = 0.27 + (top - 0.27) * smooth(0.25, 1, v)
  return { w, d }
}

/** How far the front face stands out at height v (x = 0). */
export function frontZ(v: number, open: number) {
  return section(v, open).d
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
      let x = w * spow(c, 0.42)
      let z = d * spow(s, 0.42)
      // creases near the mouth (fewer once it's pulled open), plus the landing ripple
      const crease = 0.012 * Math.sin(u * 42 + v * 7) * smooth(0.55, 1, v) * (1 - open * 0.6)
      const ripple = wobble * 0.05 * Math.sin(v * Math.PI) * Math.sin(time * 22 + u * 12)
      const len = Math.hypot(x, z) || 1
      x += (x / len) * (crease + ripple)
      z += (z / len) * (crease + ripple)
      // an open rim sags a little at the middle of the front and back
      const y = v * TOTE_H - 0.06 * open * Math.abs(s) ** 3 * smooth(0.8, 1, v)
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
    const x = w * spow(Math.cos(a), 0.42)
    const z = d * spow(Math.sin(a), 0.42)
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

function makeHandle() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, -0.04, 0),
    new THREE.Vector3(-0.4, 0.34, 0),
    new THREE.Vector3(-0.2, 0.6, 0),
    new THREE.Vector3(0.2, 0.6, 0),
    new THREE.Vector3(0.4, 0.34, 0),
    new THREE.Vector3(0.42, -0.04, 0),
  ])
  const g = new THREE.TubeGeometry(curve, 56, 0.036, 10, false)
  // flatten the strap a touch, like folded webbing
  g.scale(1, 1, 0.55)
  return g
}

export function Tote({ rig }: { rig: ToteRig }) {
  const parts = useMemo(() => {
    const { map, bump } = denimTextures()
    const strapMap = map.clone()
    strapMap.wrapS = strapMap.wrapT = THREE.RepeatWrapping
    strapMap.repeat.set(4, 0.08)
    strapMap.needsUpdate = true
    const tag = wordsTexture(['ankita’s'], { w: 512, h: 256, font: 'hand', size: 150, color: '#1d1b17' })
    return {
      shell: makeShell(),
      base: makeBase(),
      handle: makeHandle(),
      tagGeo: new THREE.PlaneGeometry(0.46, 0.23),
      denim: new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.4, roughness: 0.92, side: THREE.FrontSide }),
      lining: new THREE.MeshStandardMaterial({ color: '#1c3352', roughness: 1, side: THREE.BackSide }),
      baseMat: new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide, color: '#c9d6e6' }),
      strap: new THREE.MeshStandardMaterial({ map: strapMap, bumpMap: bump, bumpScale: 1, roughness: 0.9 }),
      patch: new THREE.MeshStandardMaterial({ color: '#f7e34b', roughness: 0.75 }),
      tagMat: new THREE.MeshStandardMaterial({ map: tag, transparent: true, roughness: 0.8 }),
      textures: [map, bump, strapMap, tag],
    }
  }, [])

  // the tag's handwriting needs Caveat loaded first
  useEffect(() => {
    let live = true
    fontsReady().then(() => {
      if (!live) return
      const t = wordsTexture(['ankita’s'], { w: 512, h: 256, font: 'hand', size: 150, color: '#1d1b17' })
      parts.tagMat.map?.dispose()
      parts.tagMat.map = t
      parts.tagMat.needsUpdate = true
    })
    return () => {
      live = false
    }
  }, [parts])

  useEffect(
    () => () => {
      parts.shell.dispose()
      parts.base.dispose()
      parts.handle.dispose()
      parts.tagGeo.dispose()
      ;[parts.denim, parts.lining, parts.baseMat, parts.strap, parts.patch].forEach((m) => m.dispose())
      parts.tagMat.map?.dispose()
      parts.tagMat.dispose()
      parts.textures.forEach((t) => t.dispose())
    },
    [parts],
  )

  const front = useRef<THREE.Group>(null)
  const back = useRef<THREE.Group>(null)
  const patch = useRef<THREE.Group>(null)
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
    // handles: a damped spring, kicked by landings, leaning out as the mouth opens
    if (rig.kick) {
      sway.current.v += rig.kick
      rig.kick = 0
    }
    const s = sway.current
    s.v += (-s.a * 60 - s.v * 5.5) * dt
    s.a += s.v * dt
    const zTop = frontZ(1, rig.open) + 0.012
    const lean = rig.open * 0.62
    if (front.current) {
      front.current.position.z = zTop
      front.current.rotation.x = lean + s.a
    }
    if (back.current) {
      back.current.position.z = -zTop
      back.current.rotation.x = -lean - s.a * 0.8
    }
    if (patch.current) patch.current.position.z = frontZ(0.42, rig.open) + 0.004
  })

  return (
    <group>
      <mesh geometry={parts.shell} material={parts.denim} />
      <mesh geometry={parts.shell} material={parts.lining} />
      <mesh geometry={parts.base} material={parts.baseMat} />
      <group ref={front} position={[0, TOTE_H - 0.05, 0.06]}>
        <mesh geometry={parts.handle} material={parts.strap} />
      </group>
      <group ref={back} position={[0, TOTE_H - 0.05, -0.06]}>
        <mesh geometry={parts.handle} material={parts.strap} />
      </group>
      {/* a lemon patch sewn on the front, her name in her own hand */}
      <group ref={patch} position={[0.18, 0.42 * TOTE_H, 0.28]} rotation={[0, 0, -0.06]}>
        <mesh position={[0, 0, -0.002]}>
          <boxGeometry args={[0.52, 0.28, 0.012]} />
          <primitive object={parts.patch} attach="material" />
        </mesh>
        <mesh geometry={parts.tagGeo} material={parts.tagMat} position={[0, 0, 0.008]} />
      </group>
    </group>
  )
}
